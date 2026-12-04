/**
 * AGI Vision System — Main Entry Point
 * Real-time multi-source visual analysis platform
 * 
 * Architecture:
 * INPUT LAYER → PERCEPTION LAYER → ANALYSIS LAYER → REASONING LAYER → ACTION LAYER → MEMORY LAYER
 */

import express from 'express';
import { createLogger } from './utils/logger.js';
import { PerceptionEngine } from './perception/engine.js';
import { BrowserController } from './browser/controller.js';
import { AgentOrchestrator } from './agents/orchestrator.js';
import { MemoryManager } from './memory/manager.js';
import { HardwareInterface } from './hardware/interface.js';
import { AIGeneration } from './ai-generation/engine.js';
import { Dashboard } from './dashboard/server.js';
import { PokerDashboard } from './poker/dashboard.js';
import { Config } from './config/index.js';

const logger = createLogger('AGI-Vision-System');
const config = new Config();

class AGIVisionSystem {
  constructor() {
    this.app = express();
    this.port = config.get('PORT', 3000);
    this.isRunning = false;
    
    // Initialize all layers
    this.perception = new PerceptionEngine();
    this.browser = new BrowserController();
    this.agents = new AgentOrchestrator();
    this.memory = new MemoryManager();
    this.hardware = new HardwareInterface();
    this.ai = new AIGeneration();
    this.dashboard = new Dashboard();
    this.poker = new PokerDashboard();
    
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    
    // Serve static files from public directory
    this.app.use(express.static('public'));

    // Request logging
    this.app.use((req, res, next) => {
      logger.info(`${req.method} ${req.url} - ${new Date().toISOString()}`);
      next();
    });
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        layers: {
          perception: this.perception.isReady,
          browser: this.browser.isReady,
          agents: this.agents.isReady,
          memory: this.memory.isReady,
          hardware: this.hardware.isReady,
          ai: this.ai.isReady,
          dashboard: this.dashboard.isReady,
          poker: this.poker.isReady
        }
      });
    });

    // Perception endpoints
    this.app.post('/perception/screenshot', this.handleScreenshot.bind(this));
    this.app.post('/perception/pixel-diff', this.handlePixelDiff.bind(this));
    this.app.post('/perception/dom-inspect', this.handleDOMInspect.bind(this));
    this.app.post('/perception/a11y-tree', this.handleA11yTree.bind(this));
    this.app.post('/perception/ocr', this.handleOCR.bind(this));

    // Browser control endpoints
    this.app.post('/browser/navigate', this.handleNavigate.bind(this));
    this.app.post('/browser/click', this.handleClick.bind(this));
    this.app.post('/browser/type', this.handleType.bind(this));
    this.app.post('/browser/evaluate', this.handleEvaluate.bind(this));

    // Agent orchestration endpoints
    this.app.post('/agents/delegate', this.handleAgentDelegation.bind(this));
    this.app.get('/agents/status', this.handleAgentStatus.bind(this));
    this.app.post('/agents/terminate', this.handleAgentTermination.bind(this));

    // Memory endpoints
    this.app.post('/memory/store', this.handleMemoryStore.bind(this));
    this.app.get('/memory/search', this.handleMemorySearch.bind(this));
    this.app.get('/memory/recall', this.handleMemoryRecall.bind(this));

    // Hardware endpoints
    this.app.post('/hardware/capture', this.handleHardwareCapture.bind(this));
    this.app.get('/hardware/devices', this.handleDeviceList.bind(this));

    // AI generation endpoints
    this.app.post('/ai/generate-image', this.handleImageGeneration.bind(this));
    this.app.post('/ai/generate-video', this.handleVideoGeneration.bind(this));
    this.app.post('/ai/generate-audio', this.handleAudioGeneration.bind(this));
    this.app.post('/ai/generate-text', this.handleTextGeneration.bind(this));
    this.app.post('/ai/generate-embedding', this.handleEmbeddingGeneration.bind(this));

    // Dashboard endpoints
    this.app.get('/dashboard', this.handleDashboard.bind(this));
    this.app.get('/dashboard/metrics', this.handleMetrics.bind(this));

    // Poker Dashboard endpoints (right-side board: APO scores, brain confidence, card images)
    this.app.get('/poker/dashboard', this.handlePokerDashboard.bind(this));
    this.app.post('/poker/update-hand', this.handlePokerUpdateHand.bind(this));
    this.app.post('/poker/update-decision', this.handlePokerUpdateDecision.bind(this));
    this.app.get('/poker/status', this.handlePokerStatus.bind(this));
  }

  async handleScreenshot(req, res) {
    try {
      const { source, format = 'png' } = req.body;
      const screenshot = await this.perception.captureScreenshot({ source, format });
      res.json({ success: true, data: screenshot });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handlePixelDiff(req, res) {
    try {
      const { before, after } = req.body;
      const diff = await this.perception.compareScreenshots({ before, after });
      res.json({ success: true, data: diff });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleDOMInspect(req, res) {
    try {
      const { url, depth = 3 } = req.body;
      const dom = await this.browser.inspectDOM({ url, depth });
      res.json({ success: true, data: dom });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleA11yTree(req, res) {
    try {
      const { url } = req.body;
      const tree = await this.browser.getAccessibilityTree({ url });
      res.json({ success: true, data: tree });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleOCR(req, res) {
    try {
      const { image, language = 'eng' } = req.body;
      const text = await this.perception.extractText({ image, language });
      res.json({ success: true, data: text });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleNavigate(req, res) {
    try {
      const { url, waitFor = 0 } = req.body;
      await this.browser.navigate({ url, waitFor });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleClick(req, res) {
    try {
      const { selector, options = {} } = req.body;
      await this.browser.click({ selector, ...options });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleType(req, res) {
    try {
      const { selector, text, options = {} } = req.body;
      await this.browser.type({ selector, text, ...options });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleEvaluate(req, res) {
    try {
      const { expression, context = {} } = req.body;
      const result = await this.browser.evaluate({ expression, context });
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleAgentDelegation(req, res) {
    try {
      const { task, agentType, priority = 'normal' } = req.body;
      const result = await this.agents.delegate({ task, agentType, priority });
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleAgentStatus(req, res) {
    try {
      const status = await this.agents.getStatus();
      res.json({ success: true, data: status });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleAgentTermination(req, res) {
    try {
      const { agentId } = req.body;
      await this.agents.terminate({ agentId });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleMemoryStore(req, res) {
    try {
      const { key, value, metadata = {} } = req.body;
      await this.memory.store({ key, value, metadata });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleMemorySearch(req, res) {
    try {
      const { query, limit = 10 } = req.query;
      const results = await this.memory.search({ query, limit });
      res.json({ success: true, data: results });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleMemoryRecall(req, res) {
    try {
      const { resourceId, query } = req.body;
      const results = await this.memory.recall({ resourceId, query });
      res.json({ success: true, data: results });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleHardwareCapture(req, res) {
    try {
      const { deviceType, options = {} } = req.body;
      const capture = await this.hardware.capture({ deviceType, ...options });
      res.json({ success: true, data: capture });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleDeviceList(req, res) {
    try {
      const devices = await this.hardware.listDevices();
      res.json({ success: true, data: devices });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleImageGeneration(req, res) {
    try {
      const { prompt, style = 'realistic', size = '1024x1024' } = req.body;
      const image = await this.ai.generateImage({ prompt, style, size });
      res.json({ success: true, data: image });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleVideoGeneration(req, res) {
    try {
      const { prompt, duration = 5, fps = 30 } = req.body;
      const video = await this.ai.generateVideo({ prompt, duration, fps });
      res.json({ success: true, data: video });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleAudioGeneration(req, res) {
    try {
      const { text, voice = 'default', speed = 1.0 } = req.body;
      const audio = await this.ai.generateAudio({ text, voice, speed });
      res.json({ success: true, data: audio });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleTextGeneration(req, res) {
    try {
      const { prompt, model, temperature = 0.7, maxTokens = 1000, topP = 0.9 } = req.body;
      const text = await this.ai.generateText({ prompt, model, temperature, maxTokens, topP });
      res.json({ success: true, data: text });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleEmbeddingGeneration(req, res) {
    try {
      const { text, model } = req.body;
      const embedding = await this.ai.generateEmbedding({ text, model });
      res.json({ success: true, data: embedding });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleDashboard(req, res) {
    try {
      const metrics = await this.dashboard.getMetrics();
      res.json({ success: true, data: metrics });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleMetrics(req, res) {
    try {
      const metrics = await this.dashboard.getMetrics();
      res.json({ success: true, data: metrics });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // ============================================================ Poker Dashboard Handlers
  async handlePokerDashboard(req, res) {
    try {
      const state = this.poker.getDashboardState();
      res.json({ success: true, data: state });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handlePokerUpdateHand(req, res) {
    try {
      const { hole, board, pot, toCall, myStack, position, oppsActive, villainPct } = req.body;
      this.poker.updateHandState({ hole, board, pot, toCall, myStack, position, oppsActive, villainPct });
      res.json({ success: true, message: 'Hand state updated' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handlePokerUpdateDecision(req, res) {
    try {
      const { action, amount, confidence, position, opps_active, pot_odds } = req.body;
      this.poker.updateStrategyDecision({ action, amount, confidence, position, opps_active, pot_odds });
      res.json({ success: true, message: 'Strategy decision updated' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handlePokerStatus(req, res) {
    try {
      const status = this.poker.getStatus();
      res.json({ success: true, data: status });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async start() {
    try {
      logger.info('🚀 Starting AGI Vision System...');
      
      // Initialize all layers
      await this.perception.initialize();
      await this.browser.initialize();
      await this.agents.initialize();
      await this.memory.initialize();
      await this.hardware.initialize();
      await this.ai.initialize();
      await this.dashboard.initialize();
      await this.poker.initialize();
      
      // Start HTTP server
      this.app.listen(this.port, () => {
        logger.info(`✅ AGI Vision System running on port ${this.port}`);
        logger.info(`📊 Dashboard: http://localhost:${this.port}/dashboard`);
        logger.info(`🏥 Health: http://localhost:${this.port}/health`);
        this.isRunning = true;
      });
    } catch (error) {
      logger.error(`❌ Failed to start: ${error.message}`);
      process.exit(1);
    }
  }

  async stop() {
    logger.info('🛑 Stopping AGI Vision System...');
    this.isRunning = false;
    
    await this.perception.shutdown();
    await this.browser.shutdown();
    await this.agents.shutdown();
    await this.memory.shutdown();
    await this.hardware.shutdown();
    await this.ai.shutdown();
    await this.dashboard.shutdown();
    await this.poker.shutdown();
    
    logger.info('✅ AGI Vision System stopped');
  }
}

// Start the system
const system = new AGIVisionSystem();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  await system.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await system.stop();
  process.exit(0);
});

// Start if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  system.start();
}

export default AGIVisionSystem;
