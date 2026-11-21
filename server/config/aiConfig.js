import { GoogleGenAI } from '@google/genai';

/**
 * Khởi tạo Gemini AI Client từ SDK @google/genai
 * Model đọc từ biến GEMINI_MODEL (mặc định gemini-2.0-flash)
 */

let aiClient = null;

export function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL || 'gemini-2.0-flash';
}

