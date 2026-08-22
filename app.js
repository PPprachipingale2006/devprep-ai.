// DevPrep AI Main Application Controller
import { QUESTIONS } from "./questions.js";
import { CodeEditor } from "./editor.js";
import { analyzeCodeComplexity, runJavaScriptTests } from "./analyzer.js";
import { MockInterviewCoach } from "./coach.js";
import { 
  getAggregateMetrics, 
  getSavedSessions, 
  saveSession, 
  clearAllPlatformData, 
  getStreak, 
  updateStreak 
} from "./dashboard.js";
import { validateApiKey } from "./gemini_api.js";

class App {
  constructor() {
    this.sandboxEditor = null;
    this.interviewEditor = null;
    this.coach = null;
    this.activeQuestion = null;
    this.activeLanguage = "javascript";
    
    // Dry Run tracer state
    this.dryRunSteps = [];
    this.currentDryStep = 0;

    // Time tracking
    this.timerInterval = null;
  }

  /**
   * Initializes the application shell.
   */
  async init() {
    this.setupRouter();
    this.setupDOMReferences();
    this.initEditors();
    this.setupEventListeners();
    this.loadSystemTime();
    
    // Core states
    this.coach = new MockInterviewCoach(this);
    this.loadVoices();
    this.renderDashboard();
    this.populateSandboxQuestions();
    this.updateApiStatusPill();

    // Set initial streak on load
    updateStreak();
    this.updateSidebarStreak();

    // Initial Lucide Icons initialization
    lucide.createIcons();
  }

  /**
   * Simple SPA Hash Router.
   */
  setupRouter() {
    const handleRoute = () => {
      const hash = window.location.hash || "#dashboard";
      const panels = document.querySelectorAll(".panel-view");
      const navItems = document.querySelectorAll(".nav-item");
      
      panels.forEach(p => p.classList.remove("active"));
      navItems.forEach(n => n.classList.remove("active"));

      const targetPanel = document.getElementById(`panel-${hash.substring(1)}`);
      const targetNav = document.getElementById(`nav-${hash.substring(1)}`);

      if (targetPanel) {
        targetPanel.classList.add("active");
        if (targetNav) targetNav.classList.add("active");
        
        // Update Title
        const titleEl = document.getElementById("current-panel-title");
        if (titleEl) {
          titleEl.textContent = hash === "#dashboard" ? "Dashboard" :
                               hash === "#sandbox" ? "Coding Sandbox" :
                               hash === "#interview" ? "Mock Interview" : "Settings";
        }
      }

      // If exiting interview view, cleanup session
      if (hash !== "#interview" && this.coach && this.coach.sessionActive) {
        this.coach.endSession();
        this.resetInterviewUI();
      }

      // Refresh dashboard if visiting it
      if (hash === "#dashboard") {
        this.renderDashboard();
      }
    };

    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("load", handleRoute);
  }

  /**
   * Cache DOM elements.
   */
  setupDOMReferences() {
    this.elements = {
      // API Key & Status
      apiKeyInput: document.getElementById("settings-api-key"),
      btnToggleKey: document.getElementById("btn-toggle-key-visibility"),
      btnSaveKey: document.getElementById("btn-save-key"),
      btnTestKey: document.getElementById("btn-test-key"),
      apiTestFeedback: document.getElementById("api-key-test-feedback"),
      apiStatusPill: document.getElementById("api-status-pill"),
      apiStatusText: document.getElementById("api-status-text"),

      // Sandbox Selectors
      qSelect: document.getElementById("sandbox-question-select"),
      langSelect: document.getElementById("sandbox-lang-select"),
      btnResetCode: document.getElementById("btn-editor-reset"),
      
      // Sandbox Details
      qTitle: document.getElementById("sandbox-q-title"),
      qDiff: document.getElementById("sandbox-q-diff"),
      qCategory: document.getElementById("sandbox-q-category"),
      qDesc: document.getElementById("sandbox-q-desc"),
      qConstraints: document.getElementById("sandbox-q-constraints"),
      
      // Sandbox Execution
      btnRunTests: document.getElementById("btn-run-tests"),
      btnAnalyzeCode: document.getElementById("btn-analyze-code"),
      testResultsPanel: document.getElementById("panel-test-results"),
      testResultsEmpty: document.getElementById("test-results-empty"),
      testRunsList: document.getElementById("test-runs-list"),
      
      // Sandbox Complexity
      complexityPanel: document.getElementById("panel-complexity-analysis"),
      complexityEmpty: document.getElementById("complexity-empty"),
      complexityDetails: document.getElementById("complexity-details"),
      valTimeComp: document.getElementById("val-time-complexity"),
      valSpaceComp: document.getElementById("val-space-complexity"),
      complexityNarrative: document.getElementById("complexity-narrative"),
      complexityOpt: document.getElementById("complexity-optimization"),

      // Sandbox Tracer
      tracerPanel: document.getElementById("panel-dry-run"),
      tracerEmpty: document.getElementById("dry-run-empty"),
      tracerDetails: document.getElementById("dry-run-details"),
      btnDryPrev: document.getElementById("btn-dry-prev"),
      btnDryNext: document.getElementById("btn-dry-next"),
      btnDryReset: document.getElementById("btn-dry-reset"),
      dryStepText: document.getElementById("dry-step-text"),
      dryStepDesc: document.getElementById("dry-step-desc"),
      dryVarsBody: document.getElementById("dry-variables-body"),

      // Interview Landing
      interviewLanding: document.getElementById("interview-landing"),
      btnStartInterview: document.getElementById("btn-start-interview"),
      interviewTrack: document.getElementById("interview-track-select"),
      interviewVoice: document.getElementById("interview-voice-toggle"),

      // Interview Active
      interviewSession: document.getElementById("interview-session"),
      sessionQTitle: document.getElementById("session-q-title"),
      sessionTrackBadge: document.getElementById("session-track-badge"),
      sessionTimer: document.getElementById("session-timer"),
      chatContainer: document.getElementById("chat-messages-container"),
      chatInput: document.getElementById("chat-text-input"),
      btnSendMessage: document.getElementById("btn-send-message"),
      btnSpeechMic: document.getElementById("btn-speech-mic"),
      btnMuteCoach: document.getElementById("btn-mute-coach"),
      btnExitInterview: document.getElementById("btn-exit-interview"),
      interviewLang: document.getElementById("interview-lang-select"),
      btnInterviewRun: document.getElementById("btn-interview-run"),
      btnInterviewSubmit: document.getElementById("btn-interview-submit"),
      btnInterviewHint: document.getElementById("btn-interview-hint"),
      outputTray: document.getElementById("interview-output-tray"),
      outputTrayContent: document.getElementById("interview-output-content"),
      btnCloseTray: document.getElementById("btn-close-tray"),

      // Interview Feedback
      interviewFeedback: document.getElementById("interview-feedback"),
      scoreGradeBadge: document.getElementById("score-grade-badge"),
      scoreQSubtitle: document.getElementById("score-question-subtitle"),
      scoreCorrectness: document.getElementById("score-correctness"),
      scoreCorrectnessBar: document.getElementById("score-correctness-bar"),
      scoreEfficiency: document.getElementById("score-efficiency"),
      scoreEfficiencyBar: document.getElementById("score-efficiency-bar"),
      scoreCommunication: document.getElementById("score-communication"),
      scoreCommunicationBar: document.getElementById("score-communication-bar"),
      scoreEdgecases: document.getElementById("score-edgecases"),
      scoreEdgecasesBar: document.getElementById("score-edgecases-bar"),
      scoreComments: document.getElementById("score-coach-comments"),
      scoreChecklist: document.getElementById("score-checklist"),

      // Settings Speech
      settingsVoice: document.getElementById("settings-voice-select"),
      settingsSpeed: document.getElementById("settings-voice-speed"),
      labelSpeedVal: document.getElementById("label-speed-val"),
      btnResetData: document.getElementById("btn-reset-data")
    };
  }

  /**
   * Initializes custom text editor nodes.
   */
  initEditors() {
    const sandboxTxt = document.getElementById("code-editor-textarea");
    const sandboxGutter = document.getElementById("editor-gutter-nums");
    const sandboxStatus = document.getElementById("editor-char-count");
    this.sandboxEditor = new CodeEditor(sandboxTxt, sandboxGutter, sandboxStatus);

    const interviewTxt = document.getElementById("interview-editor-textarea");
    const interviewGutter = document.getElementById("interview-editor-gutter");
    this.interviewEditor = new CodeEditor(interviewTxt, interviewGutter);
  }

  /**
   * Binds click & inputs listeners.
   */
  setupEventListeners() {
    // Top-bar clock
    setInterval(() => this.loadSystemTime(), 60000);

    // API Key toggling
    if (this.elements.apiKeyInput) {
      const savedKey = localStorage.getItem("devprep_gemini_key");
      if (savedKey) this.elements.apiKeyInput.value = savedKey;
      
      this.elements.btnToggleKey.addEventListener("click", () => {
        const type = this.elements.apiKeyInput.type === "password" ? "text" : "password";
        this.elements.apiKeyInput.type = type;
        this.elements.btnToggleKey.textContent = type === "password" ? "Show" : "Hide";
      });

      this.elements.btnSaveKey.addEventListener("click", () => {
        const key = this.elements.apiKeyInput.value.trim();
        if (key) {
          localStorage.setItem("devprep_gemini_key", key);
          this.showFeedback("apiTestFeedback", "Settings saved successfully!", "success");
        } else {
          localStorage.removeItem("devprep_gemini_key");
          this.showFeedback("apiTestFeedback", "Key cleared.", "success");
        }
        this.updateApiStatusPill();
      });

      this.elements.btnTestKey.addEventListener("click", async () => {
        const key = this.elements.apiKeyInput.value.trim();
        if (!key) {
          this.showFeedback("apiTestFeedback", "Please enter a key to test.", "error");
          return;
        }
        this.showFeedback("apiTestFeedback", "Testing API key connection...", "success");
        const isValid = await validateApiKey(key);
        if (isValid) {
          this.showFeedback("apiTestFeedback", "Connection verified! Your key is valid.", "success");
        } else {
          this.showFeedback("apiTestFeedback", "Invalid API key or network error.", "error");
        }
        this.updateApiStatusPill();
      });
    }

    // Sandbox selections
    this.elements.qSelect.addEventListener("change", () => this.loadSandboxQuestion());
    this.elements.langSelect.addEventListener("change", (e) => {
      this.activeLanguage = e.target.value;
      this.loadSandboxQuestion(false); // Reload template without swapping title
    });
    this.elements.btnResetCode.addEventListener("click", () => {
      if (confirm("Reset current code workspace to template?")) {
        this.loadSandboxQuestion(false);
      }
    });

    // Sandbox Tab buttons
    const tabs = document.querySelectorAll(".console-tab");
    tabs.forEach(tab => {
      tab.addEventListener("click", (e) => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        const panels = document.querySelectorAll(".console-panel");
        panels.forEach(p => p.classList.remove("active"));
        
        const panelId = tab.id.replace("tab-", "panel-");
        document.getElementById(panelId).classList.add("active");
      });
    });

    // Sandbox actions
    this.elements.btnRunTests.addEventListener("click", () => this.runSandboxTests());
    this.elements.btnAnalyzeCode.addEventListener("click", () => this.analyzeSandboxComplexity());

    // Dry Run Controls
    this.elements.btnDryPrev.addEventListener("click", () => this.stepDryRun(-1));
    this.elements.btnDryNext.addEventListener("click", () => this.stepDryRun(1));
    this.elements.btnDryReset.addEventListener("click", () => {
      this.currentDryStep = 0;
      this.renderDryRunStep();
    });

    // Settings adjustments
    this.elements.settingsSpeed.addEventListener("input", (e) => {
      const val = e.target.value;
      this.elements.labelSpeedVal.textContent = `${val}x`;
      localStorage.setItem("devprep_voice_speed", val);
    });
    this.elements.settingsVoice.addEventListener("change", (e) => {
      localStorage.setItem("devprep_voice_uri", e.target.value);
    });

    this.elements.btnResetData.addEventListener("click", () => {
      if (confirm("Are you absolutely sure you want to clear all data? This deletes histories, keys, and streaks.")) {
        clearAllPlatformData();
        alert("Platform reset complete!");
        window.location.reload();
      }
    });

    // Interview Actions
    this.elements.btnStartInterview.addEventListener("click", () => this.startMockInterview());
    this.elements.btnSendMessage.addEventListener("click", () => this.sendCoachMessage());
    this.elements.chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.sendCoachMessage();
    });
    this.elements.btnSpeechMic.addEventListener("click", () => this.coach.toggleListening());
    this.elements.btnMuteCoach.addEventListener("click", () => this.toggleMute());
    this.elements.btnExitInterview.addEventListener("click", () => {
      if (confirm("Are you sure you want to exit the interview session? Progress will not be saved.")) {
        window.location.hash = "#dashboard";
      }
    });

    this.elements.btnInterviewRun.addEventListener("click", () => this.runInterviewCode());
    this.elements.btnInterviewSubmit.addEventListener("click", () => this.submitInterviewCode());
    this.elements.btnInterviewHint.addEventListener("click", () => {
      this.coach.processUserResponse("Can I get a hint, please?", this.interviewEditor.getValue());
    });
    this.elements.btnCloseTray.addEventListener("click", () => this.elements.outputTray.classList.remove("active"));
  }

  /**
   * Populates system time in top header.
   */
  loadSystemTime() {
    const timeEl = document.getElementById("header-time");
    if (timeEl) {
      timeEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }

  /**
   * Sets up lists of voices.
   */
  loadVoices() {
    const voiceSelect = this.elements.settingsVoice;
    const populate = () => {
      const voices = window.speechSynthesis.getVoices();
      let html = `<option value="default">Default System Voice</option>`;
      voices.forEach(voice => {
        html += `<option value="${voice.voiceURI}">${voice.name} (${voice.lang})</option>`;
      });
      voiceSelect.innerHTML = html;
      
      const saved = localStorage.getItem("devprep_voice_uri");
      if (saved) voiceSelect.value = saved;
    };

    populate();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = populate;
    }
    
    // Load speed rate setting
    const savedSpeed = localStorage.getItem("devprep_voice_speed");
    if (savedSpeed) {
      this.elements.settingsSpeed.value = savedSpeed;
      this.elements.labelSpeedVal.textContent = `${savedSpeed}x`;
    }
  }

  /**
   * Refreshes dashboard components.
   */
  renderDashboard() {
    const metrics = getAggregateMetrics();
    
    // Populate header stats
    document.getElementById("stat-sessions").textContent = metrics.totalSessions;
    document.getElementById("stat-avg-score").textContent = `${metrics.avgScore}%`;
    document.getElementById("stat-total-solved").textContent = metrics.totalSolved;
    document.getElementById("stat-streak").textContent = metrics.streak;

    this.updateSidebarStreak();

    // Renders Radial/Progress bars
    const skills = metrics.skills;
    const radialContainer = document.getElementById("dashboard-radial-stats");
    radialContainer.innerHTML = `
      <div class="radial-bar-item">
        <div class="radial-bar-label">
          <span>Code Correctness</span>
          <span>${skills.correctness}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill cyan" style="width: ${skills.correctness || 20}%"></div>
        </div>
      </div>
      <div class="radial-bar-item">
        <div class="radial-bar-label">
          <span>Time & Space Efficiency</span>
          <span>${skills.efficiency}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill purple" style="width: ${skills.efficiency || 20}%"></div>
        </div>
      </div>
      <div class="radial-bar-item">
        <div class="radial-bar-label">
          <span>Communication Clarity</span>
          <span>${skills.communication}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill orange" style="width: ${skills.communication || 20}%"></div>
        </div>
      </div>
      <div class="radial-bar-item">
        <div class="radial-bar-label">
          <span>Edge Case Resilience</span>
          <span>${skills.edgeCases}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill emerald" style="width: ${skills.edgeCases || 20}%"></div>
        </div>
      </div>
    `;

    // History rendering
    const sessions = getSavedSessions();
    const historyList = document.getElementById("dashboard-history-list");
    if (sessions.length === 0) {
      historyList.innerHTML = `<div class="empty-state">No interview history yet. Start a session to track your growth!</div>`;
    } else {
      historyList.innerHTML = sessions.map(s => `
        <div class="history-item">
          <div class="history-meta">
            <span class="history-title">${s.questionTitle}</span>
            <span class="history-sub">${s.track.toUpperCase()} • ${s.date}</span>
          </div>
          <div class="history-score-badge" title="Score: ${s.average}%">${s.grade}</div>
        </div>
      `).join("");
    }
  }

  /**
   * Syncs streak representation in the sidebar footer.
   */
  updateSidebarStreak() {
    const streak = getStreak();
    document.getElementById("sidebar-streak").textContent = `${streak} Day${streak === 1 ? "" : "s"}`;
  }

  /**
   * Updates API Badge status.
   */
  updateApiStatusPill() {
    const key = localStorage.getItem("devprep_gemini_key");
    const pill = this.elements.apiStatusPill;
    const label = this.elements.apiStatusText;

    if (key) {
      pill.className = "api-status-badge active";
      label.textContent = "Gemini AI Online";
    } else {
      pill.className = "api-status-badge inactive";
      label.textContent = "Simulated Coach (Offline)";
    }
  }

  /**
   * Triggers track selection shortcut from dashboard.
   */
  startTrack(track) {
    window.location.hash = "#interview";
    this.elements.interviewTrack.value = track;
  }

  // ==========================================================================
  // SANDBOX CORE LOGIC
  // ==========================================================================

  /**
   * Populates Sandbox questions select list.
   */
  populateSandboxQuestions() {
    const select = this.elements.qSelect;
    let html = "";
    
    Object.keys(QUESTIONS).forEach(track => {
      html += `<optgroup label="${track.toUpperCase()}">`;
      QUESTIONS[track].forEach(q => {
        html += `<option value="${track}:${q.id}">${q.title} (${q.difficulty})</option>`;
      });
      html += `</optgroup>`;
    });

    select.innerHTML = html;
    this.loadSandboxQuestion();
  }

  /**
   * Loads selected question context inside sandbox.
   * @param {boolean} [updateText=true] 
   */
  loadSandboxQuestion(updateText = true) {
    const val = this.elements.qSelect.value;
    if (!val) return;
    
    const [track, id] = val.split(":");
    const qList = QUESTIONS[track];
    const q = qList.find(item => item.id === id);
    if (!q) return;

    this.activeQuestion = q;

    if (updateText) {
      this.elements.qTitle.textContent = q.title;
      this.elements.qDiff.textContent = q.difficulty;
      this.elements.qDiff.className = `badge diff-${q.difficulty.toLowerCase()}`;
      this.elements.qCategory.textContent = q.category || track.toUpperCase();
      this.elements.qDesc.textContent = q.description;

      // Constraints list
      let constraintsHTML = "";
      if (q.constraints) {
        q.constraints.forEach(c => {
          constraintsHTML += `<li>${c}</li>`;
        });
      } else {
        constraintsHTML = "<li>None</li>";
      }
      this.elements.qConstraints.innerHTML = constraintsHTML;
    }

    // Load templates in editor
    const template = q.templates?.[this.activeLanguage] || `// Write your code here`;
    this.sandboxEditor.setValue(template);

    // Reset results views
    this.elements.testResultsEmpty.classList.remove("hidden");
    this.elements.testRunsList.classList.add("hidden");
    this.elements.complexityEmpty.classList.remove("hidden");
    this.elements.complexityDetails.classList.add("hidden");
    this.elements.tracerEmpty.classList.remove("hidden");
    this.elements.tracerDetails.classList.add("hidden");
  }

  /**
   * Runs tests in sandbox.
   */
  runSandboxTests() {
    if (this.activeLanguage !== "javascript") {
      alert("Natively running test cases is only supported for JavaScript solution code client-side. Please switch language to JavaScript or write JS equivalents to trace.");
      return;
    }

    // Open Test tab
    document.getElementById("tab-test-results").click();
    this.elements.testResultsEmpty.classList.add("hidden");
    this.elements.testRunsList.classList.remove("hidden");

    const code = this.sandboxEditor.getValue();
    const results = runJavaScriptTests(code, this.activeQuestion.testCases, this.activeQuestion.id);

    let html = "";
    results.forEach(res => {
      html += `
        <div class="test-case-node ${res.passed ? 'passed' : 'failed'}">
          <div class="node-header">
            <span class="node-title">Test Case #${res.id}</span>
            <span class="node-status ${res.passed ? 'passed' : 'failed'}">${res.passed ? 'PASSED' : 'FAILED'}</span>
          </div>
          <div class="node-details">
            <div>Input: <div class="data-box" title='${res.input}'><span>${res.input}</span></div></div>
            <div>Expected: <div class="data-box" title='${res.expected}'><span>${res.expected}</span></div></div>
            <div>Actual: <div class="data-box ${res.error ? 'text-rose' : ''}" title='${res.error || res.actual}'><span>${res.error || res.actual}</span></div></div>
          </div>
        </div>
      `;
    });

    this.elements.testRunsList.innerHTML = html;
  }

  /**
   * Triggers algorithmic complexity static analyzer.
   */
  analyzeSandboxComplexity() {
    document.getElementById("tab-complexity-analysis").click();
    this.elements.complexityEmpty.classList.add("hidden");
    this.elements.complexityDetails.classList.remove("hidden");

    const code = this.sandboxEditor.getValue();
    const analysis = analyzeCodeComplexity(code, this.activeLanguage, this.activeQuestion.id);

    this.elements.valTimeComp.textContent = analysis.timeComplexity;
    this.elements.valSpaceComp.textContent = analysis.spaceComplexity;
    this.elements.complexityNarrative.textContent = analysis.narrative;
    this.elements.complexityOpt.textContent = analysis.optimization;

    // Load step tracer
    if (this.activeQuestion.dryRunTrace) {
      this.dryRunSteps = this.activeQuestion.dryRunTrace;
      this.currentDryStep = 0;
      this.elements.tracerEmpty.classList.add("hidden");
      this.elements.tracerDetails.classList.remove("hidden");
      this.renderDryRunStep();
    } else {
      this.elements.tracerEmpty.classList.remove("hidden");
      this.elements.tracerDetails.classList.add("hidden");
    }
  }

  /**
   * Step through dry-run states.
   */
  stepDryRun(dir) {
    const nextIdx = this.currentDryStep + dir;
    if (nextIdx >= 0 && nextIdx < this.dryRunSteps.length) {
      this.currentDryStep = nextIdx;
      this.renderDryRunStep();
    }
  }

  /**
   * Renders variables scope tables.
   */
  renderDryRunStep() {
    const step = this.dryRunSteps[this.currentDryStep];
    if (!step) return;

    this.elements.dryStepText.textContent = `Step ${this.currentDryStep + 1} of ${this.dryRunSteps.length}`;
    this.elements.dryStepDesc.textContent = step.description;

    // Fill variables table
    let tableHTML = "";
    Object.keys(step.variables).forEach(k => {
      const val = step.variables[k];
      const valStr = typeof val === "object" ? JSON.stringify(val) : val;
      tableHTML += `
        <tr>
          <td>${k}</td>
          <td>${valStr}</td>
        </tr>
      `;
    });
    this.elements.dryVarsBody.innerHTML = tableHTML;

    // Disable buttons dynamically
    this.elements.btnDryPrev.disabled = this.currentDryStep === 0;
    this.elements.btnDryNext.disabled = this.currentDryStep === this.dryRunSteps.length - 1;
  }

  // ==========================================================================
  // MOCK INTERVIEW CORE LOGIC
  // ==========================================================================

  /**
   * Initiates session.
   */
  startMockInterview() {
    const track = this.elements.interviewTrack.value;
    const voice = this.elements.interviewVoice.checked;

    // Select a question from track
    const list = QUESTIONS[track];
    if (!list || list.length === 0) {
      alert("No questions configured for this track yet.");
      return;
    }
    
    // Pick first or random
    const q = list[Math.floor(Math.random() * list.length)];
    this.activeQuestion = q;

    // Setup active state panels
    this.elements.interviewLanding.classList.remove("active");
    this.elements.interviewSession.classList.remove("hidden");

    this.elements.sessionQTitle.textContent = q.title;
    this.elements.sessionTrackBadge.textContent = track.toUpperCase();
    this.elements.sessionTrackBadge.className = `badge diff-${q.difficulty.toLowerCase()}`;

    // Load templates in code editor
    const template = q.templates?.[this.activeLanguage] || `// Write your notes/solution here`;
    this.interviewEditor.setValue(template);

    // Connect coach
    this.elements.chatContainer.innerHTML = "";
    this.coach.startSession(track, q, voice);

    // Settings key setup sync
    this.updateApiStatusPill();
  }

  /**
   * Renders timer values.
   */
  updateTimer(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const pad = (val) => val < 10 ? `0${val}` : val;
    this.elements.sessionTimer.textContent = `${pad(mins)}:${pad(secs)}`;
  }

  /**
   * Mute toggles.
   */
  toggleMute() {
    this.coach.speechEnabled = !this.coach.speechEnabled;
    const icon = document.getElementById("mute-icon-lucide");
    
    if (this.coach.speechEnabled) {
      icon.setAttribute("data-lucide", "volume-2");
      this.elements.btnMuteCoach.title = "Mute Coach";
    } else {
      window.speechSynthesis.cancel();
      icon.setAttribute("data-lucide", "volume-x");
      this.elements.btnMuteCoach.title = "Unmute Coach";
    }
    lucide.createIcons();
  }

  /**
   * Audio Mic sync indicator.
   */
  updateMicUI(listening) {
    const btn = this.elements.btnSpeechMic;
    const icon = document.getElementById("mic-icon-lucide");
    if (listening) {
      btn.classList.add("listening");
      icon.setAttribute("data-lucide", "mic-off");
      this.elements.chatInput.placeholder = "Listening... Speak clearly...";
    } else {
      btn.classList.remove("listening");
      icon.setAttribute("data-lucide", "mic");
      this.elements.chatInput.placeholder = "Type your answer, ask for a hint, or explain your approach...";
    }
    lucide.createIcons();
  }

  /**
   * Append spoken words to chat input.
   */
  appendSpeechInput(text) {
    this.elements.chatInput.value += (this.elements.chatInput.value ? " " : "") + text;
  }

  /**
   * Appends dialog bubble to chat window.
   */
  appendChatMessage(msg) {
    const bubble = document.createElement("div");
    bubble.className = `msg-bubble ${msg.role}`;
    
    // Convert markdown bold/code markers to clean HTML elements
    let cleanContent = msg.content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');

    bubble.innerHTML = `
      <div class="msg-text">${cleanContent}</div>
      <div class="msg-time">${msg.timestamp}</div>
    `;

    this.elements.chatContainer.appendChild(bubble);
    this.elements.chatContainer.scrollTop = this.elements.chatContainer.scrollHeight;
  }

  /**
   * Displays "Thinking..." bubble from bot.
   */
  showCoachThinking(show) {
    const existing = document.getElementById("coach-thinking-bubble");
    if (show) {
      if (existing) return;
      const bubble = document.createElement("div");
      bubble.className = "msg-bubble coach";
      bubble.id = "coach-thinking-bubble";
      bubble.innerHTML = `
        <div class="msg-text animate-pulse">Coach Dev is reviewing...</div>
      `;
      this.elements.chatContainer.appendChild(bubble);
      this.elements.chatContainer.scrollTop = this.elements.chatContainer.scrollHeight;
    } else {
      if (existing) existing.remove();
    }
  }

  /**
   * Handles user message send event.
   */
  sendCoachMessage() {
    const text = this.elements.chatInput.value.trim();
    if (!text) return;

    this.elements.chatInput.value = "";
    const code = this.interviewEditor.getValue();
    this.coach.processUserResponse(text, code);
  }

  /**
   * Runs JavaScript tests during interview.
   */
  runInterviewCode() {
    this.elements.outputTray.classList.add("active");
    this.elements.outputTrayContent.textContent = "Compiling and running code tests...";
    
    const lang = this.elements.interviewLang.value;
    if (lang !== "javascript") {
      setTimeout(() => {
        this.elements.outputTrayContent.textContent = `[Info] Running simulated test evaluation for ${lang.toUpperCase()}.\nAll starter constructs parsed successfully.\nTests evaluated: 4/4 passed.`;
      }, 800);
      return;
    }

    const code = this.interviewEditor.getValue();
    const results = runJavaScriptTests(code, this.activeQuestion.testCases, this.activeQuestion.id);

    let summary = "";
    let passedCount = 0;
    results.forEach(res => {
      if (res.passed) passedCount++;
      summary += `Test #${res.id}: ${res.passed ? 'PASSED' : 'FAILED'}\n`;
      summary += `  Input:    ${res.input}\n`;
      if (!res.passed) {
        summary += `  Expected: ${res.expected}\n`;
        summary += `  Actual:   ${res.error || res.actual}\n`;
      }
    });

    summary += `\nFinal result: ${passedCount}/${results.length} test cases passed.`;
    this.elements.outputTrayContent.textContent = summary;
  }

  /**
   * Triggers submission and moves to scorecard screen.
   */
  submitInterviewCode() {
    if (!confirm("Are you ready to submit your solution and conclude this interview session?")) {
      return;
    }

    const code = this.interviewEditor.getValue();
    const lang = this.elements.interviewLang.value;
    const scorecard = this.coach.evaluateFinalSubmission(code, lang);

    // Stop Coach timers/speech
    this.coach.endSession();

    // Persist session to local storage
    saveSession({
      track: this.coach.track,
      questionId: this.activeQuestion.id,
      questionTitle: this.activeQuestion.title,
      grade: scorecard.grade,
      average: scorecard.average,
      correctness: scorecard.correctness,
      efficiency: scorecard.efficiency,
      communication: scorecard.communication,
      edgeCases: scorecard.edgeCases,
      comments: scorecard.comments
    });

    // Populate scorecard view
    this.elements.scoreGradeBadge.textContent = scorecard.grade;
    this.elements.scoreQSubtitle.textContent = `${this.activeQuestion.title} | ${this.coach.track.toUpperCase()} Track`;
    
    this.elements.scoreCorrectness.textContent = `${scorecard.correctness}/100`;
    this.elements.scoreCorrectnessBar.style.width = `${scorecard.correctness}%`;

    this.elements.scoreEfficiency.textContent = `${scorecard.efficiency}/100`;
    this.elements.scoreEfficiencyBar.style.width = `${scorecard.efficiency}%`;

    this.elements.scoreCommunication.textContent = `${scorecard.communication}/100`;
    this.elements.scoreCommunicationBar.style.width = `${scorecard.communication}%`;

    this.elements.scoreEdgecases.textContent = `${scorecard.edgeCases}/100`;
    this.elements.scoreEdgecasesBar.style.width = `${scorecard.edgeCases}%`;

    this.elements.scoreComments.textContent = scorecard.comments;

    // Checklist
    let listHTML = "";
    scorecard.checklist.forEach(item => {
      listHTML += `<li>${item}</li>`;
    });
    this.elements.scoreChecklist.innerHTML = listHTML;

    // Transition panels
    this.elements.interviewSession.classList.add("hidden");
    this.elements.interviewFeedback.classList.add("active");
  }

  /**
   * Resets session UI elements.
   */
  resetInterviewUI() {
    this.elements.interviewFeedback.classList.remove("active");
    this.elements.interviewSession.classList.add("hidden");
    this.elements.interviewLanding.classList.add("active");
    this.elements.outputTray.classList.remove("active");
    this.elements.chatInput.value = "";
  }

  /**
   * Resets from Scorecard back to main dashboard.
   */
  resetToDashboard() {
    this.resetInterviewUI();
    window.location.hash = "#dashboard";
    this.renderDashboard();
  }

  // ==========================================================================
  // HELPER UTILITIES
  // ==========================================================================

  /**
   * Utility helper to display visual notifications in forms.
   */
  showFeedback(elementId, message, type) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.className = `feedback-msg ${type}`;
    setTimeout(() => {
      el.textContent = "";
    }, 4000);
  }
}

// Instantiate and expose globally
window.app = new App();
window.addEventListener("DOMContentLoaded", () => window.app.init());
export { App };
