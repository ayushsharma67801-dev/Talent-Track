const { GoogleGenerativeAI } = require("@google/generative-ai");
const { geminiApiKey } = require("../config/config");

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

/**
 * Sanitize and fix JSON response.
 * @param {string} responseText - Raw response text from Gemini.
 * @returns {object[]} - Parsed JSON array.
 */
const sanitizeJsonResponse = (responseText) => {
  try {
    return JSON.parse(responseText);
  } catch (error) {
    console.warn("Malformed JSON detected. Attempting to fix...", error.message);

    if (!responseText.trim().endsWith("]")) {
      console.warn("JSON is missing closing ']'.");
      const lastClosingBraceIndex = responseText.lastIndexOf("}");
      if (lastClosingBraceIndex !== -1) {
        responseText = responseText.substring(0, lastClosingBraceIndex + 1);
      }
      responseText = `${responseText.trim()}]`;
    }

    try {
      return JSON.parse(responseText);
    } catch (finalError) {
      console.error("Final fix failed. Unable to parse JSON.", finalError.message);
      throw new Error("Failed to sanitize JSON response.");
    }
  }
};

/**
 * Find soft matches between two sets of keywords using Gemini.
 * @param {string[]} resumeKeywords - Keywords extracted from the resume.
 * @param {string[]} jobKeywords - Keywords extracted from the job description.
 * @returns {Promise<object[]>} - Array of matched keywords with confidence scores.
 */
const findSoftMatches = async (resumeKeywords, jobKeywords) => {
  console.log("Processing keywords for soft matching:", { resumeKeywords, jobKeywords });

  if (!Array.isArray(resumeKeywords) || !Array.isArray(jobKeywords)) {
    throw new Error("Both resumeKeywords and jobKeywords must be arrays.");
  }

  try {
    const prompt = `
    Match the following keywords from the resume with the keywords from the job description based on semantic similarity.
    Provide matches in the format:
    [
      {
        "resumeKeyword": "keyword from resume",
        "jobKeyword": "keyword from job description",
        "confidence": 0.85
      }
    ]

    - All numbers (e.g., confidence) must be decimals between 0 and 1.
    - Ensure the response is valid JSON.
    - Do NOT add explanations or extra text.

    Resume Keywords: ${resumeKeywords.join(", ")}
    Job Keywords: ${jobKeywords.join(", ")}

    Respond ONLY with the JSON array.
    `;

    console.log("Gemini Prompt for Soft Matching:", prompt);

    // Call Gemini
    const result = await model.generateContent(prompt);
    let responseText = result.response.text().trim();

    console.log("Raw Response from Gemini:", responseText);

    // Strip ```json fences if present
    if (responseText.startsWith("```")) {
      responseText = responseText.replace(/```(?:json)?/g, "").trim();
    }

    // Sanitize & parse JSON
    const matches = sanitizeJsonResponse(responseText);

    // Validate
    matches.forEach((match) => {
      if (
        typeof match.resumeKeyword !== "string" ||
        typeof match.jobKeyword !== "string" ||
        typeof match.confidence !== "number" ||
        match.confidence < 0 ||
        match.confidence > 1
      ) {
        throw new Error(`Invalid match data: ${JSON.stringify(match)}`);
      }
    });

    // Sort by confidence
    matches.sort((a, b) => b.confidence - a.confidence);

    console.log("Sorted Matches:", matches);
    return matches;

  } catch (error) {
    console.error("Error during soft matching:", error.message);
    throw new Error("Failed to find soft matches using Gemini.");
  }
};

module.exports = findSoftMatches;
