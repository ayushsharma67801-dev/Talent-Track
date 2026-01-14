const { GoogleGenerativeAI } = require("@google/generative-ai");
const { geminiApiKey } = require("../config/config");

if (!geminiApiKey) {
  console.error("Gemini API Key is missing. Ensure it is set in the config file.");
  throw new Error("Gemini API Key is not defined.");
}
console.log("Loaded Gemini API Key:", geminiApiKey);

const genAI = new GoogleGenerativeAI(geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
console.log("Gemini client initialized successfully");

/**
 * Extract keywords using Gemini.
 * @param {string} text - The input text.
 * @returns {Promise<string[]>} - Extracted keywords as an array.
 */
const extractKeywords = async (text) => {
  console.log("Processing text for keyword extraction:", text);

  if (!text || text.trim().length === 0) {
    console.error("No valid text provided for keyword extraction.");
    throw new Error("Input text is empty or invalid.");
  }

  try {
    const prompt = `Extract the most relevant and specific keywords from the following text. Focus on:
    - Technical skills (e.g., programming languages, frameworks, tools)
    - Professional achievements (e.g., projects, leadership roles, metrics-driven accomplishments)
    - Senior-level experience indicators (e.g., team management, strategic decision-making, architecture design)
    - Certifications, advanced degrees, and professional memberships
    Return a comma-separated list of keywords:\n\n${text}`;

    console.log("Gemini Prompt:", prompt);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    console.log("Response from Gemini:", responseText);

    const keywords = responseText
      .trim()
      .split(",")
      .map((keyword) => keyword.trim());

    console.log("Extracted Keywords:", keywords);
    return keywords;
  } catch (error) {
    console.error("Error during keyword extraction:", error.message || error);
    throw new Error("Failed to extract keywords using Gemini.");
  }
};

module.exports = extractKeywords;
