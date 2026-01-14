require('dotenv').config();

module.exports = {
  geminiApiKey: process.env.OPENAI_API_KEY,
};

console.log("Loaded OpenAI API Key:", process.env.OPENAI_API_KEY);
