/**
 * AGI Vision System — Memory Manager
 * Persistent memory storage, retrieval, and semantic search
 */

import { createLogger } from '../utils/logger.js';
import { Config } from '../config/index.js';

const logger = createLogger('Memory-Manager');
const config = new Config();

export class MemoryManager {
  constructor() {
    this.isReady = false;
    this.memoryStore = new Map();
    this.vectorStore = null;
    this.collectionName = config.get('MEMORY.COLLECTION_NAME', 'agi-vision-memory');
    this.vectorSize = config.get('MEMORY.VECTOR_SIZE', 1536);
    this.similarityThreshold = config.get('MEMORY.SIMILARITY_THRESHOLD', 0.8);
  }

  async initialize() {
    try {
      logger.info('Initializing Memory Manager...');
      
      // In production, this would connect to Qdrant
      // For now, set up mock state
      this.isReady = true;
      logger.info('✅ Memory Manager initialized');
      return true;
    } catch (error) {
      logger.error(`❌ Failed to initialize: ${error.message}`);
      this.isReady = false;
      throw error;
    }
  }

  async shutdown() {
    logger.info('Shutting down Memory Manager...');
    this.isReady = false;
    this.memoryStore.clear();
    this.vectorStore = null;
    logger.info('✅ Memory Manager shut down');
  }

  /**
   * Store memory entry
   */
  async store(options = {}) {
    const { key, value, metadata = {}, vector = null } = options;
    
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info(`Storing memory: ${key}...`);
    
    try {
      const memoryId = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const memoryEntry = {
        id: memoryId,
        key,
        value,
        metadata,
        vector,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Store in memory
      this.memoryStore.set(key, memoryEntry);
      
      // Store in vector database (in production)
      if (vector) {
        await this.memoryStoreVector(memoryId, vector, metadata);
      }

      logger.info(`✅ Memory stored: ${memoryId}`);
      return {
        id: memoryId,
        key,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`❌ Memory storage failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Search memories by query
   */
  async search(options = {}) {
    const { query, limit = 10, metadataFilter = null } = options;
    
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info(`Searching memories: ${query}...`);
    
    try {
      // In production, this would use vector similarity search
      const results = [];
      
      // Simple keyword search for now
      for (const [key, memory] of this.memoryStore) {
        if (query && typeof memory.value === 'string' && !memory.value.toLowerCase().includes(query.toLowerCase())) {
          continue;
        }
        
        if (metadataFilter && this.matchesMetadataFilter(memory, metadataFilter)) {
          continue;
        }
        
        results.push({
          id: memory.id,
          key: memory.key,
          value: memory.value,
          metadata: memory.metadata,
          score: 1.0,
          createdAt: memory.createdAt
        });
      }

      // Sort by score and limit
      results.sort((a, b) => b.score - a.score);
      return results.slice(0, limit);
    } catch (error) {
      logger.error(`❌ Memory search failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Recall memories by resource ID
   */
  async recall(options = {}) {
    const { resourceId, query = null, limit = 10 } = options;
    
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info(`Recalling memories for ${resourceId}...`);
    
    try {
      const results = [];
      
      for (const [key, memory] of this.memoryStore) {
        if (resourceId && memory.metadata.resourceId !== resourceId) {
          continue;
        }
        
        if (query && typeof memory.value === 'string' && !memory.value.toLowerCase().includes(query.toLowerCase())) {
          continue;
        }
        
        results.push({
          id: memory.id,
          key: memory.key,
          value: memory.value,
          metadata: memory.metadata,
          score: 1.0,
          createdAt: memory.createdAt
        });
      }

      results.sort((a, b) => b.score - a.score);
      return results.slice(0, limit);
    } catch (error) {
      logger.error(`❌ Memory recall failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Store vector embedding
   */
  async storeVector(id, vector, metadata = {}) {
    // In production, this would use Qdrant client
    // For now, store in memory
    if (!this.vectorStore) {
      this.vectorStore = new Map();
    }
    
    this.vectorStore.set(id, {
      vector,
      metadata,
      createdAt: new Date().toISOString()
    });
    
    return true;
  }

  /**
   * Search vectors by similarity
   */
  async searchVector(queryVector, options = {}) {
    const { limit = 10, threshold = this.similarityThreshold } = options;
    
    if (!this.vectorStore) {
      return [];
    }

    const results = [];
    
    for (const [id, data] of this.vectorStore) {
      const similarity = this.cosineSimilarity(queryVector, data.vector);
      
      if (similarity >= threshold) {
        results.push({
          id,
          score: similarity,
          metadata: data.metadata,
          createdAt: data.createdAt
        });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }

  /**
   * Calculate cosine similarity
   */
  cosineSimilarity(a, b) {
    if (a.length !== b.length) {
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * Check if memory matches metadata filter
   */
  matchesMetadataFilter(memory, filter) {
    for (const [key, value] of Object.entries(filter)) {
      if (memory.metadata[key] !== value) {
        return true; // Does not match
      }
    }
    return false; // Matches
  }

  /**
   * Delete memory
   */
  async delete(options = {}) {
    const { key } = options;
    
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info(`Deleting memory: ${key}...`);
    
    try {
      const deleted = this.memoryStore.delete(key);
      
      if (deleted) {
        logger.info(`✅ Memory deleted: ${key}`);
      } else {
        logger.warn(`⚠️ Memory not found: ${key}`);
      }
      
      return {
        key,
        deleted,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`❌ Memory deletion failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get memory count
   */
  getCount() {
    return this.memoryStore.size;
  }

  /**
   * Get all keys
   */
  getKeys() {
    return Array.from(this.memoryStore.keys());
  }

  /**
   * Get memory by key
   */
  get(key) {
    return this.memoryStore.get(key) || null;
  }

  /**
   * Update memory
   */
  async update(options = {}) {
    const { key, value, metadata = {} } = options;
    
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info(`Updating memory: ${key}...`);
    
    try {
      const memory = this.memoryStore.get(key);
      
      if (!memory) {
        throw new Error(`Memory not found: ${key}`);
      }

      memory.value = value || memory.value;
      memory.metadata = { ...memory.metadata, ...metadata };
      memory.updatedAt = new Date().toISOString();

      logger.info(`✅ Memory updated: ${key}`);
      return memory;
    } catch (error) {
      logger.error(`❌ Memory update failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clear all memories
   */
  async clear() {
    if (!this.isReady) {
      throw new Error('Memory Manager not ready');
    }

    logger.info('Clearing all memories...');
    
    try {
      this.memoryStore.clear();
      this.vectorStore = null;
      
      logger.info('✅ All memories cleared');
      return {
        cleared: true,
        count: 0,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`❌ Memory clear failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      ready: this.isReady,
      memoryCount: this.memoryStore.size,
      vectorCount: this.vectorStore ? this.vectorStore.size : 0,
      collectionName: this.collectionName,
      vectorSize: this.vectorSize,
      similarityThreshold: this.similarityThreshold
    };
  }
}
