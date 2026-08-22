// Dashboard & Analytics Persistence Module

/**
 * Retrieves all saved mock interview sessions from localStorage.
 * @returns {Array<object>} Saved sessions array.
 */
export function getSavedSessions() {
  try {
    return JSON.parse(localStorage.getItem("devprep_sessions") || "[]");
  } catch (e) {
    return [];
  }
}

/**
 * Saves a new completed session.
 * @param {object} session - Session evaluations.
 */
export function saveSession(session) {
  const sessions = getSavedSessions();
  const newSession = {
    ...session,
    id: Date.now(),
    date: new Date().toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    })
  };
  sessions.unshift(newSession); // Newest first
  localStorage.setItem("devprep_sessions", JSON.stringify(sessions));

  // Update solved problem set
  const solved = getSolvedProblems();
  if (session.average >= 70 && !solved.includes(session.questionId)) {
    solved.push(session.questionId);
    localStorage.setItem("devprep_solved_problems", JSON.stringify(solved));
  }

  updateStreak();
}

/**
 * Retrieves unique solved problem IDs.
 * @returns {Array<string>} Solved problem IDs.
 */
export function getSolvedProblems() {
  try {
    return JSON.parse(localStorage.getItem("devprep_solved_problems") || "[]");
  } catch (e) {
    return [];
  }
}

/**
 * Manages daily streak calculations.
 */
export function updateStreak() {
  const lastActiveStr = localStorage.getItem("devprep_last_active_date");
  const todayStr = new Date().toDateString();
  let streak = parseInt(localStorage.getItem("devprep_streak") || "0");

  if (lastActiveStr) {
    const lastActiveDate = new Date(lastActiveStr);
    const todayDate = new Date(todayStr);
    const diffTime = Math.abs(todayDate - lastActiveDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays > 1) {
      streak = 1;
    }
    // If diffDays is 0, user already active today, streak remains same
  } else {
    streak = 1;
  }

  localStorage.setItem("devprep_streak", streak.toString());
  localStorage.setItem("devprep_last_active_date", todayStr);
  return streak;
}

/**
 * Calculates current streak.
 * @returns {number}
 */
export function getStreak() {
  // Check if streak was broken (e.g. last active was over 1 day ago)
  const lastActiveStr = localStorage.getItem("devprep_last_active_date");
  if (!lastActiveStr) return 0;
  
  const lastActiveDate = new Date(lastActiveStr);
  const todayDate = new Date(new Date().toDateString());
  const diffTime = Math.abs(todayDate - lastActiveDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 1) {
    localStorage.setItem("devprep_streak", "0");
    return 0;
  }
  return parseInt(localStorage.getItem("devprep_streak") || "0");
}

/**
 * Gathers aggregate metrics for the dashboard indicators.
 * @returns {object}
 */
export function getAggregateMetrics() {
  const sessions = getSavedSessions();
  const solved = getSolvedProblems();
  const streak = getStreak();

  const totalSessions = sessions.length;
  let avgScore = 0;
  if (totalSessions > 0) {
    const sum = sessions.reduce((acc, s) => acc + (s.average || 0), 0);
    avgScore = Math.round(sum / totalSessions);
  }

  // Calculate scores per criteria
  let correctnessSum = 0;
  let efficiencySum = 0;
  let communicationSum = 0;
  let edgecasesSum = 0;

  if (totalSessions > 0) {
    sessions.forEach(s => {
      correctnessSum += s.correctness || 0;
      efficiencySum += s.efficiency || 0;
      communicationSum += s.communication || 0;
      edgecasesSum += s.edgeCases || 0;
    });
    correctnessSum = Math.round(correctnessSum / totalSessions);
    efficiencySum = Math.round(efficiencySum / totalSessions);
    communicationSum = Math.round(communicationSum / totalSessions);
    edgecasesSum = Math.round(edgecasesSum / totalSessions);
  } else {
    // Defaults if empty
    correctnessSum = 0;
    efficiencySum = 0;
    communicationSum = 0;
    edgecasesSum = 0;
  }

  return {
    totalSessions,
    avgScore,
    totalSolved: solved.length,
    streak,
    skills: {
      correctness: correctnessSum,
      efficiency: efficiencySum,
      communication: communicationSum,
      edgeCases: edgecasesSum
    }
  };
}

/**
 * Helper to wipe all user metrics.
 */
export function clearAllPlatformData() {
  localStorage.removeItem("devprep_sessions");
  localStorage.removeItem("devprep_solved_problems");
  localStorage.removeItem("devprep_streak");
  localStorage.removeItem("devprep_last_active_date");
  localStorage.removeItem("devprep_gemini_key");
  localStorage.removeItem("devprep_voice_uri");
  localStorage.removeItem("devprep_voice_speed");
}
