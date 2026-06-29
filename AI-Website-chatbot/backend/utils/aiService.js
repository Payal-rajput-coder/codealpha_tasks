require('dotenv').config();

const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

/**
 * Generate AI response using Gemini or OpenAI
 * @param {string} userMessage - Current user message
 * @param {Array} history - Previous conversation history [{role, content}]
 * @param {string} systemPrompt - Optional system instructions
 * @returns {Promise<string>} - AI generated response
 */
async function generateAIResponse(userMessage, history = [], systemPrompt = '') {
  const defaultSystem = `You are a helpful, friendly AI assistant for a website. 
Be concise, professional, and helpful. 
Keep responses under 150 words unless detailed explanation is needed.
If you don't know something specific about the company, say you'll connect them with a human agent.
${systemPrompt}`;

  try {
    if (AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY) {
      return await generateWithOpenAI(userMessage, history, defaultSystem);
    } else if (process.env.GEMINI_API_KEY) {
      return await generateWithGemini(userMessage, history, defaultSystem);
    } else {
      return getFallbackResponse();
    }
  } catch (err) {
    console.error('AI generation error:', err.message);
    return getFallbackResponse();
  }
}

async function generateWithGemini(userMessage, history, systemPrompt) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const chat = model.startChat({
    history: history.slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.7,
      topP: 0.9,
    },
    systemInstruction: systemPrompt,
  });

  const result = await chat.sendMessage(userMessage);
  return result.response.text();
}

async function generateWithOpenAI(userMessage, history, systemPrompt) {
  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8).map((msg) => ({ role: msg.role, content: msg.content })),
    { role: 'user', content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages,
    max_tokens: 300,
    temperature: 0.7,
  });

  return completion.choices[0].message.content;
}

function getFallbackResponse() {
  const fallbacks = [
    "I'm having trouble connecting right now. Please try again in a moment or contact our support team.",
    "I apologize, but I'm temporarily unavailable. Our team will be happy to assist you at support@example.com.",
    "I couldn't process that right now. Please try again or reach out to our support team for immediate help.",
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

module.exports = { generateAIResponse, getFallbackResponse };
