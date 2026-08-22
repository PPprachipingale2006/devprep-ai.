// DevPrep AI Question Bank
export const QUESTIONS = {
  algorithms: [
    {
      id: "fibonacci",
      title: "N-th Fibonacci Number",
      difficulty: "Easy",
      category: "Dynamic Programming",
      description: "Given an integer `n`, return the `n`-th Fibonacci number. The Fibonacci sequence is defined as:\n`F(0) = 0, F(1) = 1`\n`F(n) = F(n-1) + F(n-2)` for `n > 1`.\n\nOptimize your solution to run in O(n) time and O(1) space.",
      constraints: ["0 <= n <= 30"],
      templates: {
        javascript: `function fibonacci(n) {\n    // Write your code here\n    \n}`,
        python: `def fibonacci(n: int) -> int:\n    # Write your code here\n    pass`,
        java: `public class Solution {\n    public int fibonacci(int n) {\n        // Write your code here\n        return 0;\n    }\n}`
      },
      testCases: [
        { input: 0, output: 0 },
        { input: 1, output: 1 },
        { input: 5, output: 5 },
        { input: 10, output: 55 }
      ],
      hints: [
        "A naive recursive approach has O(2^n) time complexity due to redundant calculations.",
        "You can use memoization (top-down) or tabulating (bottom-up) to achieve O(n) time complexity.",
        "To achieve O(1) space, only keep track of the last two calculated values instead of storing the whole array."
      ],
      dryRunTrace: [
        { step: 1, variables: { n: 5, prev2: 0, prev1: 1, i: 2 }, description: "Initialize variables: prev2 = 0, prev1 = 1." },
        { step: 2, variables: { n: 5, prev2: 0, prev1: 1, curr: 1, i: 2 }, description: "Loop i = 2: calculate curr = prev1 + prev2 = 1. Update prev2 = 1, prev1 = 1." },
        { step: 3, variables: { n: 5, prev2: 1, prev1: 1, curr: 2, i: 3 }, description: "Loop i = 3: calculate curr = prev1 + prev2 = 2. Update prev2 = 1, prev1 = 2." },
        { step: 4, variables: { n: 5, prev2: 1, prev1: 2, curr: 3, i: 4 }, description: "Loop i = 4: calculate curr = prev1 + prev2 = 3. Update prev2 = 2, prev1 = 3." },
        { step: 5, variables: { n: 5, prev2: 2, prev1: 3, curr: 5, i: 5 }, description: "Loop i = 5: calculate curr = prev1 + prev2 = 5. Update prev2 = 3, prev1 = 5." },
        { step: 6, variables: { n: 5, result: 5 }, description: "Loop finished. Return 5." }
      ],
      keywords: ["memo", "cache", "dp", "loop", "while", "recursive"]
    },
    {
      id: "two-sum",
      title: "Two Sum",
      difficulty: "Easy",
      category: "Arrays & Hashing",
      description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.",
      constraints: [
        "2 <= nums.length <= 10^4",
        "-10^9 <= nums[i] <= 10^9",
        "-10^9 <= target <= 10^9"
      ],
      templates: {
        javascript: `function twoSum(nums, target) {\n    // Write your code here\n    \n}`,
        python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your code here\n    pass`,
        java: `public class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}`
      },
      testCases: [
        { input: { nums: [2, 7, 11, 15], target: 9 }, output: [0, 1] },
        { input: { nums: [3, 2, 4], target: 6 }, output: [1, 2] },
        { input: { nums: [3, 3], target: 6 }, output: [0, 1] }
      ],
      hints: [
        "A brute force solution would check all pairs, taking O(n^2) time.",
        "Can we check if the complement (target - nums[i]) exists in the array? If so, where?",
        "Use a hash map to store the number and its index. This allows O(1) lookups, yielding an O(n) time solution."
      ],
      dryRunTrace: [
        { step: 1, variables: { nums: [2,7,11,15], target: 9, map: {} }, description: "Initialize an empty hash map to store seen numbers and their indices." },
        { step: 2, variables: { i: 0, num: 2, complement: 7, map: {} }, description: "Index 0: num = 2. Complement = 9 - 2 = 7. 7 is not in map. Store map[2] = 0." },
        { step: 3, variables: { i: 1, num: 7, complement: 2, map: { 2: 0 } }, description: "Index 1: num = 7. Complement = 9 - 7 = 2. 2 is found in map at index 0!" },
        { step: 4, variables: { result: [0, 1] }, description: "Match found. Return [0, 1]." }
      ],
      keywords: ["map", "dict", "hashmap", "complement", "seen", "index"]
    },
    {
      id: "valid-parentheses",
      title: "Valid Parentheses",
      difficulty: "Easy",
      category: "Stacks",
      description: "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s consists of parentheses only '()[]{}'"
      ],
      templates: {
        javascript: `function isValid(s) {\n    // Write your code here\n    \n}`,
        python: `def is_valid(s: str) -> bool:\n    # Write your code here\n    pass`,
        java: `public class Solution {\n    public boolean isValid(String s) {\n        // Write your code here\n        return false;\n    }\n}`
      },
      testCases: [
        { input: "()", output: true },
        { input: "()[]{}", output: true },
        { input: "(]", output: false },
        { input: "([])", output: true }
      ],
      hints: [
        "Use a stack data structure to keep track of open brackets.",
        "When you see a closing bracket, check if it matches the bracket on top of the stack.",
        "At the end, if the stack is empty, then the string is valid. If elements remain, it is invalid."
      ],
      dryRunTrace: [
        { step: 1, variables: { s: "([])", stack: [] }, description: "Initialize stack = []" },
        { step: 2, variables: { char: "(", stack: ["("] }, description: "Character is '('. Push to stack." },
        { step: 3, variables: { char: "[", stack: ["(", "["] }, description: "Character is '['. Push to stack." },
        { step: 4, variables: { char: "]", stack: ["("] }, description: "Character is ']'. Match with top of stack '['. Pop '['." },
        { step: 5, variables: { char: ")", stack: [] }, description: "Character is ')'. Match with top of stack '('. Pop '('." },
        { step: 6, variables: { isValid: true }, description: "String processing completed. Stack is empty, return true." }
      ],
      keywords: ["stack", "push", "pop", "match", "bracket", "map", "dict"]
    }
  ],
  systems: [
    {
      id: "rate-limiter",
      title: "Design an API Rate Limiter",
      difficulty: "Medium",
      category: "System Design",
      description: "Design an API Rate Limiter to limit the number of requests a client can make to an API within a given window of time. This protects the service from denial-of-service (DoS) attacks, brute-forcing, and resource starvation.\n\nExplain how you would handle:\n1. **Algorithm:** Which rate-limiting algorithm to use (e.g., Token Bucket, Leaking Bucket, Fixed Window, Sliding Window Log/Counter).\n2. **Architecture:** Where to place the rate limiter (API Gateway vs middleware).\n3. **Scalability:** How to scale the rate limiter across multiple servers using a shared data store (like Redis) and handle concurrency issues (like race conditions).",
      rubric: [
        "Mentions algorithms: Token Bucket, Leaking Bucket, or Sliding Window.",
        "Proposes Redis or equivalent memory store for shared state.",
        "Addresses race conditions using Redis transactions/Lua scripts or lock systems.",
        "Explains response headers (X-Ratelimit-Limit, X-Ratelimit-Remaining)."
      ],
      hints: [
        "Think about memory footprints. Sliding window logs can grow very large; sliding window counters are much more compact.",
        "For race conditions, how does a standard read-modify-write operation fail under concurrency? How can Redis Lua scripts solve this?"
      ]
    },
    {
      id: "url-shortener",
      title: "Design a URL Shortener (TinyURL)",
      difficulty: "Medium",
      category: "System Design",
      description: "Design a service like TinyURL that creates shorter aliases for long URLs. When a user requests the short URL, they should be redirected to the original long URL.\n\nAddress the following requirements:\n1. **Encoding:** How do you generate the short URL hash (e.g., Base62)? How do you prevent collisions?\n2. **Database:** Which database fits best (NoSQL vs Relational)?\n3. **Redirection:** How do you achieve low-latency redirection (e.g., caching, CDN)?\n4. **Scale:** Handle 100M new URLs per month and calculate storage/bandwidth capacity requirements.",
      rubric: [
        "Estimates storage capacity (e.g., ~1.2 TB for 5 years).",
        "Proposes Base62 encoding (`[a-zA-Z0-9]`).",
        "Uses a counter-based or range-based key generation service (KGS) to avoid hash collisions.",
        "Proposes Redis/Memcached cache for hot URLs."
      ],
      hints: [
        "Base62 encoding gives 62^7 (~3.5 Trillion) combinations with a 7-character hash, which is more than enough.",
        "Using standard MD5 or SHA256 and taking the first 7 chars will lead to hash collisions. A central key generation service solves this."
      ]
    }
  ],
  frontend: [
    {
      id: "debounce",
      title: "Implement a Custom Debounce Function",
      difficulty: "Easy",
      category: "JS Concepts",
      description: "Write a function `debounce(fn, delay)` that returns a debounced version of the passed function. The debounced function delays the execution of `fn` until after `delay` milliseconds have elapsed since the last time the debounced function was invoked.\n\nMake sure that:\n1. The debounced function preserves the execution context (`this`) and receives all original arguments.\n2. It supports canceling pending executions (e.g., via a `.cancel()` method on the returned function).",
      templates: {
        javascript: `function debounce(fn, delay) {\n    // Write your code here\n    \n}`
      },
      testCases: [
        { input: "Call thrice within 50ms, delay = 100ms", output: "Function executes exactly once, 100ms after last call" }
      ],
      hints: [
        "Use `setTimeout` to delay execution.",
        "Clear the previous timer using `clearTimeout` on each function call.",
        "To preserve `this` and arguments, use `.apply(this, args)` inside the wrapper."
      ],
      keywords: ["clearTimeout", "setTimeout", "apply", "context", "this", "cancel"]
    },
    {
      id: "optimize-lcp",
      title: "Optimize Largest Contentful Paint (LCP)",
      difficulty: "Medium",
      category: "Performance",
      description: "Imagine a client-side rendered Single-Page Application (SPA) where the Largest Contentful Paint (LCP) element is a large hero banner image (`<img>`). Currently, the LCP score is poor (4.8 seconds).\n\nDescribe a step-by-step audit and optimization process to bring the LCP down to a healthy range (< 2.5 seconds). Mention HTML/CSS tags, networking tricks, and loading directives.",
      rubric: [
        "Mentions fetchpriority='high' on the LCP image.",
        "Mentions preloading the LCP image using link rel='preload'.",
        "Mentions server-side rendering (SSR) or prerendering to expose the image tag earlier.",
        "Mentions compressing/formatting the image (WebP/AVIF, responsive sizes via srcset)."
      ],
      hints: [
        "In a client-side app, the browser doesn't know about the image until the bundle executes. How can we make the browser discover the image URL earlier?",
        "Avoid using lazy loading (`loading='lazy'`) on the LCP image as it delays rendering."
      ]
    }
  ],
  behavioral: [
    {
      id: "conflict",
      title: "Handling Conflict with a Team Member",
      difficulty: "Medium",
      category: "Teamwork & Collaboration",
      description: "Describe a situation where you had a significant disagreement or conflict with a coworker, peer, or manager. How did you handle the situation? What was the outcome, and what did you learn?\n\nFormulate your response using the **STAR Method**:\n- **Situation:** Describe the context.\n- **Task:** Explain your responsibility or challenge.\n- **Action:** Detail the constructive actions you took to resolve it.\n- **Result:** Share the positive, quantifiable outcomes.",
      rubric: [
        "Structures response with clear Situation, Task, Action, and Result (STAR).",
        "Focuses on professional, objective problem-solving rather than personal complaints.",
        "Demonstrates active listening, compromise, and empathy.",
        "Reflects on personal learnings and long-term growth."
      ],
      hints: [
        "Choose a real technical or process disagreement rather than a personal dispute.",
        "Make sure to emphasize the *Action* you took to build consensus and the final positive *Result*."
      ]
    },
    {
      id: "complex-problem",
      title: "Solving a Complex Technical Challenge",
      difficulty: "Hard",
      category: "Problem Solving",
      description: "Tell me about the most complex technical problem you have solved. What made it challenging, how did you analyze and debug it, and what was your final solution?\n\nUse the **STAR Method** to guide your answer. Be specific about technologies, diagnostic tools, and metrics.",
      rubric: [
        "Uses STAR structure.",
        "Mentions specific debugging/profiling tools (e.g., Chrome DevTools, flame graphs, database explain plans).",
        "Includes quantitative metrics (e.g., 'reduced memory usage by 40%', 'reduced loading time from 8s to 2s').",
        "Highlights technical trade-offs considered during architectural design."
      ],
      hints: [
        "Don't just explain *what* the bug was. Explain your *methodology* for isolating the root cause and why your fix was the right long-term solution."
      ]
    }
  ]
};
