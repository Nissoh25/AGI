/**
 * AGI Vision System — Integration Tests
 * End-to-end verification across all layers
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import AGIVisionSystem from '../src/index.js';

describe('AGI Vision System — Integration', () => {
  let system;

  beforeAll(async () => {
    system = new AGIVisionSystem();
    // Don't actually start the HTTP server in tests
    system.isRunning = true;
    
    // Initialize all layers
    await system.perception.initialize();
    await system.browser.initialize();
    await system.agents.initialize();
    await system.memory.initialize();
    await system.hardware.initialize();
    await system.ai.initialize();
    await system.dashboard.initialize();
  });

  afterAll(async () => {
    if (system) {
      await system.stop();
    }
  });

  describe('Layer Integration', () => {
    it('should have all layers initialized', () => {
      expect(system.perception.isReady).toBe(true);
      expect(system.browser.isReady).toBe(true);
      expect(system.agents.isReady).toBe(true);
      expect(system.memory.isReady).toBe(true);
      expect(system.hardware.isReady).toBe(true);
      expect(system.ai.isReady).toBe(true);
      expect(system.dashboard.isReady).toBe(true);
    });

    it('should capture screenshot and store in memory', async () => {
      // Capture screenshot
      const screenshot = await system.perception.captureScreenshot({
        source: 'browser',
        format: 'png'
      });
      expect(screenshot).toBeDefined();
      expect(screenshot.type).toBe('browser');

      // Store in memory
      const memoryResult = await system.memory.store({
        key: 'screenshot',
        value: JSON.stringify(screenshot),
        metadata: { type: 'screenshot', source: 'browser' }
      });
      expect(memoryResult).toBeDefined();
      expect(memoryResult.key).toBe('screenshot');
    });

    it('should delegate task and store result in memory', async () => {
      // Delegate task
      const delegateResult = await system.agents.delegate({
        task: 'Analyze website structure',
        agentType: 'general-purpose',
        priority: 'high'
      });
      expect(delegateResult).toBeDefined();
      expect(delegateResult.status).toBe('delegated');

      // Store result in memory
      const memoryResult = await system.memory.store({
        key: 'agent-task',
        value: JSON.stringify(delegateResult),
        metadata: { type: 'agent-task', agentType: 'general-purpose' }
      });
      expect(memoryResult).toBeDefined();
      expect(memoryResult.key).toBe('agent-task');
    });

    it('should generate image and store in memory', async () => {
      // Generate image
      const imageResult = await system.ai.generateImage({
        prompt: 'Test image for integration',
        style: 'realistic'
      });
      expect(imageResult).toBeDefined();
      expect(imageResult.type).toBe('image');

      // Store in memory
      const memoryResult = await system.memory.store({
        key: 'generated-image',
        value: JSON.stringify(imageResult),
        metadata: { type: 'generated-image', style: 'realistic' }
      });
      expect(memoryResult).toBeDefined();
      expect(memoryResult.key).toBe('generated-image');
    });

    it('should capture from hardware and store in memory', async () => {
      // Capture from Android
      const capture = await system.hardware.capture({
        deviceType: 'android',
        deviceSerial: 'test-device'
      });
      expect(capture).toBeDefined();
      expect(capture.type).toBe('android');

      // Store in memory
      const memoryResult = await system.memory.store({
        key: 'hardware-capture',
        value: JSON.stringify(capture),
        metadata: { type: 'hardware-capture', deviceType: 'android' }
      });
      expect(memoryResult).toBeDefined();
      expect(memoryResult.key).toBe('hardware-capture');
    });

    it('should record dashboard events from all layers', async () => {
      // Record events from each layer
      system.dashboard.recordEvent({
        type: 'perception',
        message: 'Screenshot captured',
        metadata: { source: 'browser' }
      });

      system.dashboard.recordEvent({
        type: 'browser',
        message: 'Navigation completed',
        metadata: { url: 'https://example.com' }
      });

      system.dashboard.recordEvent({
        type: 'agents',
        message: 'Task delegated',
        metadata: { agentType: 'general-purpose' }
      });

      system.dashboard.recordEvent({
        type: 'memory',
        message: 'Memory stored',
        metadata: { key: 'test' }
      });

      system.dashboard.recordEvent({
        type: 'hardware',
        message: 'Device captured',
        metadata: { deviceType: 'android' }
      });

      system.dashboard.recordEvent({
        type: 'ai',
        message: 'Image generated',
        metadata: { style: 'realistic' }
      });

      // Verify events
      const events = system.dashboard.getEvents({});
      expect(events.length).toBe(6);
    });

    it('should search memories across all layers', async () => {
      // Search for perception memories
      const perceptionResults = await system.memory.search({
        query: 'screenshot',
        limit: 10
      });
      expect(perceptionResults).toBeDefined();

      // Search for agent memories
      const agentResults = await system.memory.search({
        query: 'agent',
        limit: 10
      });
      expect(agentResults).toBeDefined();

      // Search for AI memories
      const aiResults = await system.memory.search({
        query: 'image',
        limit: 10
      });
      expect(aiResults).toBeDefined();
    });

    it('should get system health from dashboard', async () => {
      const health = await system.dashboard.getSystemHealth();
      expect(health).toBeDefined();
      expect(health.status).toBe('healthy');
      expect(health.uptime).toBeGreaterThan(0);
    });

    it('should collect metrics from all layers', async () => {
      const metrics = system.dashboard.collectMetrics();
      expect(metrics).toBeDefined();
      expect(metrics.agiVision).toBeDefined();
      expect(metrics.agiVision.perception).toBeDefined();
      expect(metrics.agiVision.browser).toBeDefined();
      expect(metrics.agiVision.agents).toBeDefined();
      expect(metrics.agiVision.memory).toBeDefined();
      expect(metrics.agiVision.hardware).toBeDefined();
      expect(metrics.agiVision.ai).toBeDefined();
    });

    it('should handle concurrent operations', async () => {
      // Run multiple operations concurrently
      const [screenshot, navigate, delegate, generate] = await Promise.all([
        system.perception.captureScreenshot({ source: 'browser' }),
        system.browser.navigate({ url: 'https://example.com' }),
        system.agents.delegate({
          task: 'Concurrent task 1',
          agentType: 'general-purpose'
        }),
        system.ai.generateImage({
          prompt: 'Concurrent image',
          style: 'realistic'
        })
      ]);

      expect(screenshot).toBeDefined();
      expect(navigate).toBeDefined();
      expect(delegate).toBeDefined();
      expect(generate).toBeDefined();
    });
  });
});
