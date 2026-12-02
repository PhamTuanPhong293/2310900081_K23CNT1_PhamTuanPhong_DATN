import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

/**
 * Khởi tạo Gemini AI Client từ SDK @google/genai
 * Model đọc từ biến GEMINI_MODEL (mặc định gemini-3.5-flash-lite)
 */

const SERVER_ENV_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env');
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

let aiClient = null;
let cachedApiKey = '';

function readServerEnv() {
  try {
    if (fs.existsSync(SERVER_ENV_PATH)) {
      return dotenv.parse(fs.readFileSync(SERVER_ENV_PATH, 'utf-8'));
    }
  } catch {
    // Bỏ qua nếu không đọc được file .env
  }
  return {};
}

export function getAIClient() {
  const apiKey = (process.env.GEMINI_API_KEY || readServerEnv().GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return null;
  }
  if (!aiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export function getGeminiModel() {
  return (process.env.GEMINI_MODEL || readServerEnv().GEMINI_MODEL || '').trim() || DEFAULT_GEMINI_MODEL;
}

