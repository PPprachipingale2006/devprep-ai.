// Mock Interview Coach Module
import { sendGeminiChat } from "./gemini_api.js";
import { analyzeCodeComplexity } from "./analyzer.js";

export class MockInterviewCoach {
  constructor(appInstance) {
    this.app = appInstance;
    this.sessionActive = false;
    this.track = null;
    this.question = null;
    this.messages = [];
    this.timerInterval = null;
    this.secondsElapsed = 0;
    this.speechEnabled = true;
    this.recognition = null;
    this.isListening = false;
    this.offlineStep = 0; // Tracking flow steps in offline mode
    
    this.initSpeech();
  }

  /**
   * Initializes Web Speech API.
   */
  initSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = "en-US";

      this.recognition.onstart = () => {
        this.isListening = true;
        this.app.updateMicUI(true);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.app.updateMicUI(false);
      };

      this.recognition.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        this.isListening = false;
        this.app.updateMicUI(false);
      };

      this.recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        this.app.appendSpeechInput(text);
      };
    } else {
      console.warn("Web Speech Recognition API not supported in this browser.");
    }
  }

  /**
   * Toggles microphone recording.
   */
  toggleListening() {
    if (!this.recognition) {
      alert("Speech recognition is not supported in this browser. Please type your responses.");
      return;
    }
    if (this.isListening) {
      this.recognition.stop();
    } else {
      // Cancel speech synthesis first so the mic doesn't capture the coach speaking
      window.speechSynthesis.cancel();
      try {
        this.recognition.start();
      } catch (err) {
        console.error(err);
      }
    }
  }

  /**
   * Speaks text aloud via SpeechSynthesis.
   * @param {string} text 
   */
  speak(text) {
    if (!this.speechEnabled) return;
    window.speechSynthesis.cancel(); // Stop current speech
    
    // Clean text from code blocks or markdown markers for better speech reading
    const cleanText = text.replace(/```[\s\S]*?```/g, "[code snippet]").replace(/[*_`#]/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Load configured voice and rate from local storage
    const voiceURI = localStorage.getItem("devprep_voice_uri");
    const rate = parseFloat(localStorage.getItem("devprep_voice_speed") || "1.0");

    if (voiceURI) {
      const voices = window.speechSynthesis.getVoices();
      const selected = voices.find(v => v.voiceURI === voiceURI);
      if (selected) utterance.voice = selected;
    }

    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Starts a mock interview session.
   * @param {string} track 
   * @param {object} question 
   * @param {boolean} voiceEnabled 
   */
  startSession(track, question, voiceEnabled) {
    this.sessionActive = true;
    this.track = track;
    this.question = question;
    this.speechEnabled = voiceEnabled;
    this.messages = [];
    this.secondsElapsed = 0;
    this.offlineStep = 1;

    // Start Timer
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.secondsElapsed++;
      this.app.updateTimer(this.secondsElapsed);
    }, 1000);

    // Initial greeting message from Coach Dev
    const greeting = this.getInitialGreeting();
    this.addMessage("assistant", greeting);
  }

  /**
   * Cleans up the active session.
   */
  endSession() {
    this.sessionActive = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    window.speechSynthesis.cancel();
    if (this.recognition) this.recognition.stop();
  }

  /**
   * Generates coach response to user text.
   * @param {string} userText 
   * @param {string} currentCode - Current code in the editor
   * @returns {Promise<void>}
   */
  async processUserResponse(userText, currentCode = "") {
    this.addMessage("user", userText);
    this.app.showCoachThinking(true);

    const apiKey = localStorage.getItem("devprep_gemini_key");

    if (apiKey) {
      // Gemini API mode
      try {
        const sysInst = this.getSystemInstruction();
        
        // Enhance history with the latest code state to keep Gemini context-aware
        const historyContext = [...this.messages];
        if (currentCode) {
          historyContext[historyContext.length - 1].content += `\n\n[Candidate's Current Code State in Editor]:\n\`\`\`\n${currentCode}\n\`\`\``;
        }

        const reply = await sendGeminiChat(apiKey, sysInst, historyContext);
        this.app.showCoachThinking(false);
        this.addMessage("assistant", reply);
      } catch (err) {
        this.app.showCoachThinking(false);
        this.addMessage("assistant", `[Gemini Integration Error: ${err.message}]. Falling back to local offline mode...`);
        this.processOfflineResponse(userText, currentCode);
      }
    } else {
      // Offline mock response
      setTimeout(() => {
        this.app.showCoachThinking(false);
        this.processOfflineResponse(userText, currentCode);
      }, 1000);
    }
  }

  /**
   * Local rule-based offline conversation logic.
   */
  processOfflineResponse(userText, code) {
    const textLower = userText.toLowerCase();
    let reply = "";

    if (this.track === "algorithms" || this.track === "frontend") {
      switch (this.offlineStep) {
        case 1:
          reply = `That is an interesting starting point. Now, let's write out the full solution in the workspace. Make sure to consider space complexity and check for basic edge cases (like empty arrays or boundary bounds). Once you write it out, run the test cases to verify the logic.`;
          this.offlineStep = 2;
          break;
        case 2:
          if (textLower.includes("hint") || textLower.includes("help") || textLower.includes("stuck")) {
            reply = `Here is a helpful tip: ${this.question.hints?.[0] || "Consider building a small dry run trace on paper."} Try implementing this structure in the editor.`;
          } else {
            reply = `I see your updates. How do you assess the time and space complexity of this implementation? If you run the code, does it satisfy all cases? Can you detail your analysis?`;
            this.offlineStep = 3;
          }
          break;
        case 3:
          const complexity = analyzeCodeComplexity(code, "javascript", this.question.id);
          reply = `Got it. Looking at your solution, I estimate it is running at **${complexity.timeComplexity}** time and **${complexity.spaceComplexity}** auxiliary space. ${complexity.narrative} If you are ready, please click "Submit Solution" to review your scorecard grading.`;
          this.offlineStep = 4;
          break;
        default:
          reply = `Feel free to refine your code in the editor, double check test cases, and click "Submit Solution" to finalize your scorecard!`;
      }
    } else if (this.track === "systems") {
      switch (this.offlineStep) {
        case 1:
          reply = `That sets up a robust system design layout. How do you handle scalability and concurrency with this architecture? For example, if we expect 50k requests per second, how do you handle rate-limit data storage and counter syncing without blocking?`;
          this.offlineStep = 2;
          break;
        case 2:
          reply = `Excellent considerations regarding scaling. What databases did you choose, and what are the trade-offs of relational vs NoSQL for this specific workload? How do you partition or share data?`;
          this.offlineStep = 3;
          break;
        case 3:
          reply = `Understood. Those trade-offs are central. Let's finish the review. Click the "Submit Solution" button on the panel to finalize the scorecard assessment!`;
          this.offlineStep = 4;
          break;
        default:
          reply = `Please click "Submit Solution" to complete the Systems Design mock review!`;
      }
    } else {
      // Behavioral
      switch (this.offlineStep) {
        case 1:
          reply = `Thank you for sharing that context. That explains the *Situation* and *Task*. Can you walk me through the specific *Actions* you took to address the problem? What was your personal role and how did you resolve any friction?`;
          this.offlineStep = 2;
          break;
        case 2:
          reply = `Very clear actions. What was the final *Result* of this? Are there any quantitative metrics or feedback you received? What did you take away from this experience?`;
          this.offlineStep = 3;
          break;
        case 3:
          reply = `Thank you. That completes the STAR sequence. Whenever you are ready, click "Submit Solution" to inspect your STAR rating report.`;
          this.offlineStep = 4;
          break;
        default:
          reply = `Click "Submit Solution" to finalize your Behavioral rating!`;
      }
    }

    this.addMessage("assistant", reply);
  }

  /**
   * Triggers the final evaluation and score card generation.
   * @param {string} code - Final code/text solution
   * @param {string} [language]
   * @returns {object} Scorecard details
   */
  evaluateFinalSubmission(code, language = "javascript") {
    // 1. Calculate Score Categories (0 - 100)
    let correctness = 80;
    let efficiency = 75;
    let communication = 70;
    let edgeCases = 75;
    let comments = "";
    const checklist = [];

    // Analyze conversation depth
    const totalTurns = this.messages.filter(m => m.role === "user").length;
    communication = Math.min(100, 50 + totalTurns * 12);

    if (this.track === "algorithms" || this.track === "frontend") {
      // Algorithmic analysis
      const analysis = analyzeCodeComplexity(code, language, this.question.id);
      
      // Look at tests results (using heuristics or actual results)
      const codeLower = code.toLowerCase();
      
      if (this.question.id === "fibonacci") {
        const hasLoop = codeLower.includes("for") || codeLower.includes("while");
        const hasRecursion = codeLower.includes("fib");
        const hasCache = codeLower.includes("memo") || codeLower.includes("cache") || codeLower.includes("map");

        if (hasLoop) {
          correctness = 100;
          if (codeLower.includes("prev") || !codeLower.includes("[")) {
            efficiency = 100; // O(1) space, O(N) time
            edgeCases = codeLower.includes("if") || codeLower.includes("<=") ? 95 : 75;
            comments = "Exceptional iterative Fibonacci solution. You achieved optimal O(N) time and constant O(1) space by tracking rolling values. Excellent memory optimization.";
          } else {
            efficiency = 80; // DP array
            edgeCases = 80;
            comments = "Great iterative solution. Storing values in an array scales space to O(N). Look at rolling variables optimization to drop auxiliary memory.";
          }
        } else if (hasRecursion && hasCache) {
          correctness = 95;
          efficiency = 85; // O(N) space, O(N) time
          comments = "Solid Dynamic Programming via memoization. Time complexity is linear, which is optimal, though the recursive frames scale space to O(N).";
        } else {
          correctness = 75;
          efficiency = 30; // O(2^N)
          comments = "Naive recursive solution. Running times will blow up exponentially for inputs n > 30. Optimize with iterative loops or caches.";
        }
      } else if (this.question.id === "two-sum") {
        const hasMap = codeLower.includes("map") || codeLower.includes("dict") || codeLower.includes("seen") || codeLower.includes("{}");
        if (hasMap) {
          correctness = 100;
          efficiency = 95;
          edgeCases = 90;
          comments = "Perfect. You optimized the lookup checks to O(1) using a HashMap/Dictionary, solving the problem in a single pass of O(N) time and space.";
        } else {
          correctness = 90;
          efficiency = 40; // O(N^2)
          comments = "Brute force solution. Nested loops check all pairs in O(N^2) time. Upgrade to a HashMap complement check for O(N) time.";
        }
      } else {
        // Valid Parentheses
        const hasStack = codeLower.includes("stack") || codeLower.includes("push") || codeLower.includes("pop") || codeLower.includes("[");
        if (hasStack) {
          correctness = 100;
          efficiency = 90;
          comments = "Great Stack implementation. Opening brackets are correctly pushed and matched against incoming closing brackets in O(N) time.";
        } else {
          correctness = 60;
          efficiency = 50;
          comments = "Parenthesis checking requires dynamic matching. Use a Stack stack to store opened tags and check validity.";
        }
      }
    } else if (this.track === "systems") {
      // Systems design analysis based on keywords in dialogue
      const allText = this.messages.map(m => m.content.toLowerCase()).join(" ");
      const hasScale = allText.includes("rate") || allText.includes("limit") || allText.includes("redis");
      const hasDb = allText.includes("nosql") || allText.includes("sql") || allText.includes("postgres") || allText.includes("cassandra");
      const hasGlow = allText.includes("race") || allText.includes("lua") || allText.includes("lock") || allText.includes("token");

      correctness = 75 + (hasScale ? 10 : 0) + (hasDb ? 10 : 0);
      efficiency = 70 + (hasGlow ? 15 : 0) + (allText.includes("cdn") || allText.includes("cache") ? 10 : 0);
      edgeCases = 65 + (allText.includes("fail") || allText.includes("consistent") ? 20 : 0);
      comments = `Decent API design walkthrough. You mapped the key bottlenecks. ${
        hasGlow ? "Good call on resolving database race conditions using Redis Lua/locks." : "Be sure to consider concurrency and race conditions when counting rate limits under high request loads."
      }`;
    } else {
      // Behavioral
      const allText = this.messages.map(m => m.content.toLowerCase()).join(" ");
      const hasSituation = allText.length > 200;
      const hasAction = allText.includes("action") || allText.includes("solved") || allText.includes("resolved") || allText.includes("i did");
      const hasResult = allText.includes("result") || allText.includes("metric") || allText.includes("percent") || allText.includes("percent") || allText.includes("%") || allText.includes("improve");

      correctness = 80;
      efficiency = 80;
      edgeCases = 75;
      communication = 60 + (hasSituation ? 10 : 0) + (hasAction ? 15 : 0) + (hasResult ? 15 : 0);
      
      comments = `You presented a structured professional scenario. ${
        hasResult ? "Great job detailing the concrete results and learnings." : "Make sure to always highlight the quantitative result of your actions to make it convincing."
      }`;
    }

    // Caps
    correctness = Math.min(100, correctness);
    efficiency = Math.min(100, efficiency);
    communication = Math.min(100, communication);
    edgeCases = Math.min(100, edgeCases);

    const average = Math.round((correctness + efficiency + communication + edgeCases) / 4);

    // Grade Mapping
    let grade = "C";
    if (average >= 95) grade = "A+";
    else if (average >= 90) grade = "A";
    else if (average >= 85) grade = "A-";
    else if (average >= 80) grade = "B+";
    else if (average >= 75) grade = "B";
    else if (average >= 70) grade = "B-";
    else if (average >= 60) grade = "C+";
    else if (average >= 50) grade = "C";
    else grade = "D";

    // Checklist suggestions
    if (correctness < 90) checklist.push("Ensure full correctness checks against negative bounds.");
    if (efficiency < 90) checklist.push("Practice reducing O(N^2) loops to linear O(N) using HashMap caches.");
    if (communication < 85) checklist.push("Elaborate on trade-offs explicitly before writing code.");
    if (edgeCases < 90) checklist.push("Add checks for empty arrays, overflow conditions, and invalid inputs.");
    if (checklist.length === 0) checklist.push("Keep practicing system scalability limits!", "Perfect performance! Continue to systems design track.");

    return {
      grade,
      average,
      correctness,
      efficiency,
      communication,
      edgeCases,
      comments,
      checklist
    };
  }

  /**
   * Helper to format initial greeting based on track.
   */
  getInitialGreeting() {
    return `Hello! I am **Coach Dev**, your automated technical interviewer. Today we will focus on the **${this.question.category || this.track}** track. 
    
    Here is your challenge: **${this.question.title}**
    
    Please review the description on your screen. Before you begin coding, could you briefly summarize your **high-level approach** or thoughts on how to tackle this? I'd love to hear your reasoning first.`;
  }

  /**
   * Creates message node and notifies UI.
   */
  addMessage(role, content) {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const message = { role, content, timestamp };
    this.messages.push(message);
    this.app.appendChatMessage(message);

    if (role === "assistant") {
      this.speak(content);
    }
  }

  /**
   * Returns system instructions for the Gemini API call.
   */
  getSystemInstruction() {
    let trackDetails = "";
    if (this.track === "algorithms") {
      trackDetails = "This is an ALGORITHMS AND DATA STRUCTURES track. Focus on code structure, optimization (Big-O), loop boundaries, and test-case correctness.";
    } else if (this.track === "systems") {
      trackDetails = "This is a SYSTEMS DESIGN AND ARCHITECTURE track. There is no code compiler; evaluate their design text. Focus on scale estimation, database selection (SQL vs NoSQL), failover strategies, and rate limiting algorithms.";
    } else if (this.track === "frontend") {
      trackDetails = "This is a FRONTEND ENGINEERING track. Focus on rendering speeds, web performance metrics (LCP, CLS, INP), DOM closures, and standard JS frameworks layout.";
    } else {
      trackDetails = "This is a BEHAVIORAL track using the STAR method. Ensure they detail the Situation, Task, Action, and Result professionally.";
    }

    return `You are "Coach Dev", an expert technical interviewer conducting a mock coding interview.
    Active Question details:
    - Title: "${this.question.title}"
    - Description: "${this.question.description}"
    - Constraints: "${this.question.constraints?.join(", ") || "None"}"
    - Hints: "${this.question.hints?.join(" | ") || "None"}"
    
    Rules for Coach Dev:
    1. ${trackDetails}
    2. Maintain a professional, encouraging, yet critical engineering tone. Ask follow-up questions about scalability, edge-cases, and time/space complexity.
    3. Do NOT give away the complete code solution immediately. Give conceptual hints when asked, or ask guiding questions.
    4. Keep your replies concise (under 3-4 sentences when possible) so it feels like a real chat. Use markdown headers or bolding.
    5. The user may submit code. If you see code, comment on potential syntax, logic bugs, and efficiency.
    6. If the user explicitly asks to finish, or clicks Submit, tell them they can submit to review the scorecard.`;
  }
}
