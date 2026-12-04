/**
 * AGI Vision System — Configuration
 * Centralized configuration management
 */

import { readFileSync } from 'fs';
import { join } from 'path';

export class Config {
  constructor() {
    this.defaults = {
      PORT: 3000,
      LOG_LEVEL: 'info',
      PERCEPTION: {
        SCREENSHOT_INTERVAL: 1000,
        PIXEL_DIFF_THRESHOLD: 0.01,
        MAX_CONCURRENT_CAPTURES: 5,
        DEFAULT_FORMAT: 'png',
        DEFAULT_QUALITY: 90
      },
      BROWSER: {
        HEADLESS: true,
        WINDOW_SIZE: '1920x1080',
        TIMEOUT: 30000,
        MAX_PAGES: 10,
        DEFAULT_USER_AGENT: 'AGI-Vision-System/1.0'
      },
      AGENTS: {
        MAX_CONCURRENT: 10,
        TASK_TIMEOUT: 300000,
        RETRY_COUNT: 3,
        QUEUE_SIZE: 100
      },
      MEMORY: {
        QDRANT_URL: 'http://localhost:6333',
        COLLECTION_NAME: 'agi-vision-memory',
        VECTOR_SIZE: 1536,
        SIMILARITY_THRESHOLD: 0.8
      },
      HARDWARE: {
        ADB_HOST: 'localhost',
        ADB_PORT: 5037,
        MAX_DEVICES: 5,
        CAPTURE_TIMEOUT: 5000
      },
      AI: {
        LOCAL_MODEL: 'qwen3:14b',
        OPENROUTER_API_KEY: '',
        HUGGINGFACE_API_KEY: '',
        COMFYUI_URL: 'http://localhost:8188',
        MAX_GENERATION_TIME: 60000
      },
      DASHBOARD: {
        ENABLE_WEBSOCKET: true,
        METRICS_INTERVAL: 5000,
        MAX_HISTORY: 1000
      }
    };
    
    this.overrides = this.loadOverrides();
    this.merged = { ...this.defaults, ...this.overrides };
  }

  loadOverrides() {
    try {
      const configPath = join(process.cwd(), 'config.json');
      const configData = readFileSync(configPath, 'utf-8');
      return JSON.parse(configData);
    } catch (error) {
      return {};
    }
  }

  get(key, defaultValue = null) {
    const keys = key.split('.');
    let value = this.merged;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return defaultValue;
      }
    }
    
    return value;
  }

  set(key, value) {
    const keys = key.split('.');
    let obj = this.merged;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!(keys[i] in obj)) {
        obj[keys[i]] = {};
      }
      obj = obj[keys[i]];
    }
    
    obj[keys[keys.length - 1]] = value;
  }

  getAll() {
    return { ...this.merged };
  }

  validate() {
    const required = ['PORT', 'PERCEPTION', 'BROWSER', 'AGENTS', 'MEMORY'];
    for (const key of required) {
      if (!(key in this.merged)) {
        throw new Error(`Missing required config: ${key}`);
      }
    }
    return true;
  }
}
