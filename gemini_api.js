// Gemini API Connector Module

/**
 * Sends a chat request to the Gemini API.
 * @param {string} apiKey - The Google Gemini API key.
 * @param {string} systemInstruction - The system persona/rules for the model.
 * @param {Array<{role: string, content: string}>} history - Conversational history in unified format.
 * @param {string} [modelName] - Name of the Gemini model to use (default: gemini-1.5-flash).
 * @returns {Promise<string>} The response text from the model.
 */
export async function sendGeminiChat(apiKey, systemInstruction, history, modelName = "gemini-1.5-flash") {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please configure it in Settings.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  // Map our unified history format to the Gemini API content format:
  // - roles: 'user' -> 'user', 'assistant' -> 'model'
  // - structure: { role, parts: [{ text }] }
  const contents = history.map(msg => {
    const role = msg.role === "assistant" ? "model" : "user";
    return {
      role: role,
      parts: [{ text: msg.content }]
    };
  });

  const payload = {
    contents: contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData.error?.message || `HTTP error ${response.status}`;
      throw new Error(`Gemini API Error: ${errMsg}`);
    }

    const data = await response.json();
    const modelText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!modelText) {
      throw new Error("No response text found in the Gemini response candidate.");
    }

    return modelText;
  } catch (error) {
    console.error("Gemini API request failed:", error);
    throw error;
  }
}

/**
 * Validates the Gemini API key by sending a minimal test request.
 * @param {string} apiKey - The API key to test.
 * @returns {Promise<boolean>} Resolves to true if key is valid.
 */
export async function validateApiKey(apiKey) {
  if (!apiKey) return false;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Hello" }] }]
      })
    });
    return response.ok;
  } catch (e) {
    return false;
  }
}
