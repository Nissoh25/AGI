/**
 * AGI Vision System — Agent Orchestrator
 * Multi-agent task delegation, routing, and verification
 */

import { createLogger } from '../utils/logger.js';
import { Config } from '../config/index.js';

const logger = createLogger('Agent-Orchestrator');
const config = new Config();

// Available agent types
const AGENT_TYPES = {
  'researcher': 'Parallel research subagent that investigates a specific angle using WebSearch and WebFetch',
  'e2e-master': '20-year senior QA-automation engineer for open-source multi-power e2e',
  'design-system-prime': 'Design army specialist - Figma, Penpot, ui-sdk, 21st',
  'senior-software-engineer': 'Staff/principal-level engineering judgment for complex tasks',
  'general-purpose': 'General-purpose agent for researching complex questions and executing multi-step tasks',
  'cron-guardian': 'Cron health agent — silent-failure detection for scheduled agents',
  'spark-qa': 'QA agent — runs tests, verifies acceptance criteria one by one',
  'orchestrator': 'Task decomposition agent — breaks missions into child tasks',
  'synthesizer': 'Synthesizes research findings into a structured, citation-verified report',
  'critic': 'Evaluates combined research findings for gaps, contradictions, unsupported claims',
  'seo-writer': 'SEO content agent — competitor-aware page building, PBN-safe copy',
  'pbn-ops': 'PBN operations agent — static HTML site fixes, two-phase FTP-clean deployment',
  'network-master': '20-year senior networking/security engineer for SPARK',
  'obsidian-master': '20-year super-senior knowledge-systems engineer for Obsidian',
  'dashboard-ops': 'Dashboard agent — Hermes WebUI and Agentic OS operation',
  'ops-watch': 'Infrastructure watchdog — Docker fleet health, NEXUS probes',
  'audio-video-prime': 'Audio/video/sound development army specialist',
  'sovereign-compute-prime': 'Compute army specialist - sovereign LLM lanes, quantization',
  'rea-reverse-prime': 'Reverse-engineering army specialist - REA MCP + reap packs',
  'legal-domain-prime': 'KOD-KOD-LAW substantive legal army specialist',
  'prisma-setup-prime': 'Prisma setup army specialist — calendar-systems engineer',
  'app-infrastructure-prime': 'Application-infrastructure army specialist',
  'shoval-materials-prime': '20-year senior legal-tech knowledge engineer',
  'accountant-planner': '20-year senior legal-tech + accounting-systems planner',
  'km-agent': 'Knowledge agent — captures durable lessons to skills and memory',
  'inbox-triage': 'Inbox triage agent — prioritizes email/DM threads',
  'gsc-indexer': 'Indexing agent — GSC sync, Google Indexing API + Bing IndexNow',
  'kz-memory-warden': 'Memory-management warden for the KZ fleet',
  'figma-super-senior': '20-year super-senior design-systems engineer for Figma/Penpot/ui-sdk/21st',
  'spark-maintainer': 'Maintenance agent — skill/memory curation, stale-entry cleanup',
  'spark-researcher': 'Research agent — web search, source verification, evidence-first',
  'spark-reviewer': 'Code review agent — diffs, security implications, performance'
};

export class AgentOrchestrator {
  constructor() {
    this.isReady = false;
    this.activeAgents = new Map();
    this.taskQueue = [];
    this.maxConcurrent = config.get('AGENTS.MAX_CONCURRENT', 10);
    this.taskTimeout = config.get('AGENTS.TASK_TIMEOUT', 300000);
    this.retryCount = config.get('AGENTS.RETRY_COUNT', 3);
  }

  async initialize() {
    try {
      logger.info('Initializing Agent Orchestrator...');
      this.isReady = true;
      logger.info(`✅ Agent Orchestrator initialized (${Object.keys(AGENT_TYPES).length} agent types available)`);
      return true;
    } catch (error) {
      logger.error(`❌ Failed to initialize: ${error.message}`);
      this.isReady = false;
      throw error;
    }
  }

  async shutdown() {
    logger.info('Shutting down Agent Orchestrator...');
    this.isReady = false;
    this.activeAgents.clear();
    this.taskQueue = [];
    logger.info('✅ Agent Orchestrator shut down');
  }

  /**
   * Delegate task to agent
   */
  async delegate(options = {}) {
    const { task, agentType = 'general-purpose', priority = 'normal', metadata = {} } = options;
    
    if (!this.isReady) {
      throw new Error('Agent Orchestrator not ready');
    }

    if (!agentType || !(agentType in AGENT_TYPES)) {
      throw new Error(`Invalid agent type: ${agentType}. Available: ${Object.keys(AGENT_TYPES).join(', ')}`);
    }

    logger.info(`Delegating task to ${agentType}...`);
    
    try {
      // Check if we can accept more agents
      if (this.activeAgents.size >= this.maxConcurrent) {
        throw new Error(`Maximum concurrent agents (${this.maxConcurrent}) reached`);
      }

      // Create task
      const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const taskData = {
        id: taskId,
        task,
        agentType,
        priority,
        metadata,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        retries: 0,
        result: null,
        error: null
      };

      // Add to queue
      this.taskQueue.push(taskData);
      
      // Process immediately if capacity available
      await this.processTask(taskData);
      
      return {
        taskId,
        agentType,
        status: 'delegated',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`❌ Task delegation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Process a single task
   */
  async processTask(taskData) {
    const { id, task, agentType, priority, metadata, retries, taskTimeout = this.taskTimeout } = taskData;
    
    logger.info(`Processing task ${id} with ${agentType}...`);
    
    try {
      // Update status
      taskData.status = 'running';
      taskData.updatedAt = new Date().toISOString();
      
      // Register active agent
      this.activeAgents.set(id, {
        taskId: id,
        agentType,
        status: 'running',
        startedAt: new Date().toISOString()
      });

      // In production, this would spawn a real agent subprocess
      // For now, simulate agent execution
      const result = await this.simulateAgentExecution(task, agentType, metadata);
      
      // Update task data
      taskData.status = 'completed';
      taskData.result = result;
      taskData.updatedAt = new Date().toISOString();
      
      // Update active agent status
      this.activeAgents.set(id, {
        taskId: id,
        agentType,
        status: 'completed',
        completedAt: new Date().toISOString()
      });

      logger.info(`✅ Task ${id} completed`);
      return result;
    } catch (error) {
      logger.error(`❌ Task ${id} failed: ${error.message}`);
      
      // Update task data
      taskData.status = 'failed';
      taskData.error = error.message;
      taskData.updatedAt = new Date().toISOString();
      
      // Retry if retries remaining
      if (retries < this.retryCount) {
        logger.info(`Retrying task ${id} (${retries + 1}/${this.retryCount})...`);
        taskData.retries = retries + 1;
        taskData.status = 'pending';
        taskData.error = null;
        await this.processTask(taskData);
        return;
      }

      // Update active agent status
      this.activeAgents.set(id, {
        taskId: id,
        agentType,
        status: 'failed',
        failedAt: new Date().toISOString(),
        error: error.message
      });

      throw error;
    }
  }

  /**
   * Simulate agent execution (replace with real agent spawning in production)
   */
  async simulateAgentExecution(task, agentType, metadata) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate successful execution
        resolve({
          agentType,
          task,
          metadata,
          result: `Task completed by ${agentType}`,
          timestamp: new Date().toISOString()
        });
      }, 1000); // Simulate 1 second execution time
    });
  }

  /**
   * Get status of all agents
   */
  async getStatus() {
    if (!this.isReady) {
      throw new Error('Agent Orchestrator not ready');
    }

    return {
      ready: this.isReady,
      activeAgents: this.activeAgents.size,
      maxConcurrent: this.maxConcurrent,
      queueSize: this.taskQueue.length,
      agents: Array.from(this.activeAgents.entries()).map(([id, data]) => ({
        id,
        ...data
      })),
      queue: this.taskQueue.map(task => ({
        id: task.id,
        agentType: task.agentType,
        status: task.status,
        priority: task.priority,
        retries: task.retries,
        createdAt: task.createdAt
      }))
    };
  }

  /**
   * Terminate an active agent
   */
  async terminate(options = {}) {
    const { agentId } = options;
    
    if (!this.isReady) {
      throw new Error('Agent Orchestrator not ready');
    }

    logger.info(`Terminating agent ${agentId}...`);
    
    try {
      if (!this.activeAgents.has(agentId)) {
        throw new Error(`Agent ${agentId} not found`);
      }

      // Update agent status
      this.activeAgents.set(agentId, {
        ...this.activeAgents.get(agentId),
        status: 'terminated',
        terminatedAt: new Date().toISOString()
      });

      // Remove from active agents
      this.activeAgents.delete(agentId);

      logger.info(`✅ Agent ${agentId} terminated`);
      return {
        agentId,
        status: 'terminated',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`❌ Agent termination failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get available agent types
   */
  getAvailableAgentTypes() {
    return AGENT_TYPES;
  }

  /**
   * Validate agent type
   */
  validateAgentType(agentType) {
    return agentType in AGENT_TYPES;
  }
}
