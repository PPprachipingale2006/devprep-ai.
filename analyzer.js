// Algorithmic Code Analyzer Module

/**
 * Analyzes code complexity using static heuristics.
 * @param {string} code - The user's code.
 * @param {string} language - Target language (javascript, python, java).
 * @param {string} questionId - ID of the selected question.
 * @returns {object} Analysis details containing time complexity, space complexity, explanation, and optimization suggestions.
 */
export function analyzeCodeComplexity(code, language, questionId) {
  const codeLower = code.toLowerCase().trim();
  let timeComplexity = "O(N)";
  let spaceComplexity = "O(1)";
  let narrative = "";
  let optimization = "";

  // 1. Problem-specific intelligent analysis
  if (questionId === "fibonacci") {
    const hasRecursion = codeLower.includes("fibonacci(") || codeLower.includes("fib(");
    const hasMemo = codeLower.includes("memo") || codeLower.includes("cache") || codeLower.includes("map") || codeLower.includes("array") || codeLower.includes("[");
    const hasLoop = codeLower.includes("for") || codeLower.includes("while");

    if (hasRecursion && !hasMemo) {
      timeComplexity = "O(2^N)";
      spaceComplexity = "O(N)"; // Stack space
      narrative = "The analyzer detected raw, un-memoized recursion in your Fibonacci solution. At each step, the algorithm branches into two recursive calls (`fib(n-1) + fib(n-2)`), leading to exponential redundant calculations. The space complexity is O(N) due to the call stack depth scaling linearly with N.";
      optimization = "Implement memoization (caching results) to reduce time complexity to **O(N)**. Alternatively, write an iterative solution (using a loop) that tracks only the last two numbers to achieve **O(N) time** and **O(1) space**.";
    } else if (hasRecursion && hasMemo) {
      timeComplexity = "O(N)";
      spaceComplexity = "O(N)";
      narrative = "Excellent. You used recursive memoization (top-down Dynamic Programming). Caching computed terms prevents redundant branches, lowering time complexity to linear O(N). Space is O(N) to store cached terms and recursion stack frames.";
      optimization = "You can reduce the auxiliary space from O(N) to **O(1)** by converting this into a bottom-up iterative approach (tabulation) using only two variables to store previous values instead of the entire memo table.";
    } else if (hasLoop) {
      // Iterative
      const usesArray = codeLower.includes("new array") || codeLower.includes("arr =") || codeLower.includes("dp = [") || codeLower.includes(".push(");
      timeComplexity = "O(N)";
      if (usesArray) {
        spaceComplexity = "O(N)";
        narrative = "Your iterative bottom-up solution runs in linear O(N) time. However, storing all intermediate states in an array/list allocates O(N) extra memory space.";
        optimization = "Since you only need the previous two terms to compute the next term, you can optimize the space to **O(1)** by replacing the DP array with two integer variables (`prev1`, `prev2`) updated in each iteration.";
      } else {
        spaceComplexity = "O(1)";
        narrative = "Optimal solution! Your iterative solution uses a single loop to calculate the Fibonacci number in O(N) time, and only maintains two scalar variables to store previous states, resulting in constant O(1) auxiliary space.";
        optimization = "This is the space-time optimal solution. Well done! Make sure to verify validation checks (e.g., checking if `n` is negative or 0).";
      }
    } else {
      narrative = "The solution structure is unrecognized. Make sure you are using standard loops or recursive DP structures.";
      optimization = "Review the hints and start with a simple linear loop starting from i = 2 up to n.";
    }
  } else if (questionId === "two-sum") {
    // Two Sum Heuristics
    const hasMap = codeLower.includes("map") || codeLower.includes("dict") || codeLower.includes("seen") || codeLower.includes("hash") || (language === "javascript" && (codeLower.includes("{}") || codeLower.includes("object")));
    
    // Check for nested loops
    const loopMatches = codeLower.match(/for|while/g) || [];
    const hasNested = loopMatches.length >= 2 || codeLower.includes("nested") || (codeLower.indexOf("for") !== codeLower.lastIndexOf("for"));

    if (hasNested && !hasMap) {
      timeComplexity = "O(N^2)";
      spaceComplexity = "O(1)";
      narrative = "A nested loop was detected (brute force approach). For each element, your code searches the remainder of the array for a matching complement. This results in quadratic O(N^2) time complexity. Space complexity is O(1) since no extra storage structures are created.";
      optimization = "Optimize this to **O(N) time** by using a hash table (Map / Dictionary). Store each number's index as you iterate, and check if the complement (`target - num`) exists in the hash table in O(1) time.";
    } else if (hasMap) {
      timeComplexity = "O(N)";
      spaceComplexity = "O(N)";
      narrative = "Excellent optimization! By storing seen numbers in a Hash Map, you query complements in O(1) time. This resolves the problem in a single pass of O(N) time. The Hash Map can store up to N items, leading to O(N) space complexity.";
      optimization = "This is the standard optimal approach. To make it production-ready, ensure you throw exceptions or handle cases where no matching pair exists in the input array.";
    } else {
      narrative = "Iterating over elements to match indices. Complexity depends heavily on matching mechanisms.";
      optimization = "Try to use a single loop and a tracking Map structure to record indices.";
    }
  } else if (questionId === "valid-parentheses") {
    const hasStack = codeLower.includes("stack") || codeLower.includes("push") || codeLower.includes("pop");
    
    timeComplexity = "O(N)";
    spaceComplexity = hasStack ? "O(N)" : "O(1)";

    if (hasStack) {
      narrative = "Your solution uses a Stack to match matching closing parentheses, yielding linear O(N) time as you iterate through the string once. Space is O(N) since the stack can store up to N characters in the worst case (e.g., all opening brackets like '(((((').";
      optimization = "This is the optimal solution. To make it cleaner, you can map corresponding brackets in a static mapping dictionary rather than writing multiple conditional logic blocks.";
    } else {
      narrative = "Static evaluation of parenthesis sequences. Standard matching requires auxiliary storage to handle nesting.";
      optimization = "Use a Stack data structure. Push opening brackets on the stack, and pop them when you encounter closing brackets, comparing for matching pairs.";
    }
  } else if (questionId === "debounce") {
    timeComplexity = "O(1)";
    spaceComplexity = "O(1)";
    narrative = "Debounce operations configure a closure wrapper. Creating or clearing the timeout operates in constant O(1) time and space.";
    optimization = "Ensure that when a new function invocation occurs, you call `clearTimeout(timeoutId)` to cancel previous timers, and return a clean closure function.";
  } else {
    // General Heuristic Analyzer for scratchpad code
    const loopMatches = codeLower.match(/for\s*\(|while\s*\(|for\s+\w+\s+in|for\s+\w+\s+of/g) || [];
    const nestedLoops = codeLower.includes("nested") || (loopMatches.length >= 2 && codeLower.indexOf("for") !== codeLower.lastIndexOf("for"));
    const usesRecursion = codeLower.includes("function") && codeLower.match(/(\w+)\s*\(.*\)\s*\{[\s\S]*\1\s*\(.*\)/);

    if (nestedLoops) {
      timeComplexity = "O(N^2)";
    } else if (loopMatches.length > 0) {
      timeComplexity = "O(N)";
    } else if (usesRecursion) {
      timeComplexity = "O(2^N) [Recursive Estimate]";
    } else {
      timeComplexity = "O(1)";
    }

    const hasDataStructure = codeLower.includes("map") || codeLower.includes("set") || codeLower.includes("array") || codeLower.includes("[") || codeLower.includes("{");
    spaceComplexity = hasDataStructure ? "O(N)" : "O(1)";

    narrative = `Static parser heuristic analysis: The analyzer detected ${loopMatches.length} loop(s) and recursion: ${!!usesRecursion}. Dynamic structures found: ${hasDataStructure}.`;
    optimization = "For general code, ensure nested loops are minimized, and consider trading space (e.g. hash tables) to improve performance.";
  }

  return { timeComplexity, spaceComplexity, narrative, optimization };
}

/**
 * Sandboxed Execution of JavaScript Code.
 * @param {string} code - JavaScript code.
 * @param {Array<object>} testCases - Question test cases.
 * @param {string} questionId - ID of question.
 * @returns {Array<object>} Evaluation results for each test case.
 */
export function runJavaScriptTests(code, testCases, questionId) {
  const results = [];

  try {
    // 1. Find the name of the function to invoke based on questionId
    let functionName = "";
    if (questionId === "fibonacci") functionName = "fibonacci";
    else if (questionId === "two-sum") functionName = "twoSum";
    else if (questionId === "valid-parentheses") functionName = "isValid";
    else if (questionId === "debounce") functionName = "debounce";
    else {
      // Heuristic: search for function name in code
      const funcMatch = code.match(/function\s+(\w+)/);
      if (funcMatch) functionName = funcMatch[1];
    }

    if (!functionName) {
      throw new Error("Could not find a valid JavaScript function declaration.");
    }

    // 2. Compile user function inside a sandboxed scope
    // We append the function and return it
    const wrappedCode = `
      ${code}
      return ${functionName};
    `;

    const runner = new Function(wrappedCode)();

    if (typeof runner !== "function") {
      throw new Error(`Object '${functionName}' is not a function.`);
    }

    // 3. Run test cases
    testCases.forEach((tc, idx) => {
      try {
        let inputClone;
        // Deep clone input to prevent modification side effects
        if (typeof tc.input === "object") {
          inputClone = JSON.parse(JSON.stringify(tc.input));
        } else {
          inputClone = tc.input;
        }

        let actual;
        // Handle multi-arg inputs (e.g., Two Sum takes nums, target)
        if (questionId === "two-sum" && typeof inputClone === "object" && inputClone.nums) {
          actual = runner(inputClone.nums, inputClone.target);
        } else {
          actual = runner(inputClone);
        }

        // Compare expected vs actual
        let passed = false;
        const expected = tc.output;

        if (Array.isArray(expected)) {
          passed = Array.isArray(actual) && 
                   actual.length === expected.length && 
                   actual.every((val, i) => val === expected[i]);
        } else {
          passed = actual === expected;
        }

        results.push({
          id: idx + 1,
          input: JSON.stringify(tc.input),
          expected: JSON.stringify(tc.output),
          actual: JSON.stringify(actual),
          passed: passed,
          error: null
        });
      } catch (err) {
        results.push({
          id: idx + 1,
          input: JSON.stringify(tc.input),
          expected: JSON.stringify(tc.output),
          actual: "Execution Error",
          passed: false,
          error: err.message
        });
      }
    });
  } catch (compileError) {
    // If compilation fails, apply failure across all test cases
    return testCases.map((tc, idx) => ({
      id: idx + 1,
      input: JSON.stringify(tc.input),
      expected: JSON.stringify(tc.output),
      actual: "Compilation Failed",
      passed: false,
      error: compileError.message
    }));
  }

  return results;
}
