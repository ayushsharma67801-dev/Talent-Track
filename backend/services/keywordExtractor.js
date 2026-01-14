const { GoogleGenerativeAI } = require("@google/generative-ai");
const { geminiApiKey } = require("../config/config"); // Import Gemini key

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(geminiApiKey);

// Load the model (gemini-1.5-flash = fastest + cheapest)
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
});

/**
 * Extract keywords from text using Google Gemini.
 * @param {string} text - The input text.
 * @returns {Promise<string[]>} - Extracted keywords as an array.
 */
const extractKeywords = async (text) => {
  try {
    const prompt = `Extract relevant keywords from the following text. Only return a comma-separated list of keywords:\n${text}`;

    // Generate result from Gemini
    const result = await model.generateContent(prompt);
    const output = result.response.text();

    // Parse comma-separated keywords
    const keywords = output
      .trim()
      .split(",")
      .map((keyword) => keyword.trim());

    return keywords;
  } catch (error) {
    console.error("Error extracting keywords:", error.message);
    throw new Error("Failed to extract keywords");
  }
};

module.exports = extractKeywords;
