const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

/**
 * Preprocess text: lowercase, tokenize, stem
 */
function preprocessText(text) {
  const lower = text.toLowerCase().trim();
  const tokens = tokenizer.tokenize(lower);
  return tokens.map((t) => stemmer.stem(t));
}

/**
 * Calculate similarity score between user input and a pattern
 */
function calculateSimilarity(inputTokens, pattern) {
  const patternTokens = preprocessText(pattern);
  if (patternTokens.length === 0) return 0;

  let matches = 0;
  for (const token of inputTokens) {
    if (patternTokens.includes(token)) matches++;
  }

  // Jaccard similarity
  const union = new Set([...inputTokens, ...patternTokens]).size;
  const intersection = matches;
  const jaccard = union > 0 ? intersection / union : 0;

  // Coverage bonus (what % of pattern words are in input)
  const coverage = patternTokens.length > 0 ? intersection / patternTokens.length : 0;

  return jaccard * 0.6 + coverage * 0.4;
}

/**
 * Find the best matching intent from database intents
 * @param {string} userInput - The user's message
 * @param {Array} intents - Array of intent documents from DB
 * @returns {{ intent: Object|null, confidence: number }}
 */
function findBestIntent(userInput, intents) {
  if (!userInput || !intents || intents.length === 0) {
    return { intent: null, confidence: 0 };
  }

  const inputTokens = preprocessText(userInput);
  if (inputTokens.length === 0) return { intent: null, confidence: 0 };

  let bestMatch = null;
  let bestScore = 0;

  for (const intent of intents) {
    if (!intent.isActive) continue;

    let intentBestScore = 0;
    for (const pattern of intent.patterns) {
      const score = calculateSimilarity(inputTokens, pattern);
      if (score > intentBestScore) intentBestScore = score;
    }

    // Apply priority boost
    const priorityBoost = (intent.priority || 0) * 0.02;
    const finalScore = intentBestScore + priorityBoost;

    if (finalScore > bestScore) {
      bestScore = finalScore;
      bestMatch = intent;
    }
  }

  return { intent: bestMatch, confidence: bestScore };
}

/**
 * Get a random response from the intent's responses array
 */
function getRandomResponse(intent) {
  if (!intent || !intent.responses || intent.responses.length === 0) {
    return null;
  }
  const idx = Math.floor(Math.random() * intent.responses.length);
  return intent.responses[idx];
}

/**
 * Determine confidence threshold based on category
 */
function getThreshold(category) {
  const thresholds = {
    greeting: 0.25,
    farewell: 0.25,
    thanks: 0.25,
    fallback: 0.1,
    general: 0.35,
    faq: 0.35,
    support: 0.35,
    sales: 0.35,
  };
  return thresholds[category] || 0.35;
}

module.exports = { findBestIntent, getRandomResponse, getThreshold, preprocessText };
