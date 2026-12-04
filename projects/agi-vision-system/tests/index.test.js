/**
 * AGI Vision System — Tests
 * Basic test suite for core modules
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PerceptionEngine } from '../src/perception/engine.js';
import { BrowserController } from '../src/browser/controller.js';
import { AgentOrchestrator } from '../src/agents/orchestrator.js';
import { MemoryManager } from '../src/memory/manager.js';
import { HardwareInterface } from '../src/hardware/interface.js';
import { AIGeneration } from '../src/ai-generation/engine.js';
import { Dashboard } from '../src/dashboard/server.js';

describe('PerceptionEngine', () => {
  let engine;

  beforeEach(() => {
    engine = new PerceptionEngine();
  });

  it('should initialize', async () => {
    await engine.initialize();
    expect(engine.isReady).toBe(true);
  });

  it('should capture screenshot', async () => {
    await engine.initialize();
    const screenshot = await engine.captureScreenshot({ source: 'browser' });
    expect(screenshot).toBeDefined();
    expect(screenshot.type).toBe('browser');
  });

  it('should compare screenshots', async () => {
    await engine.initialize();
    const diff = await engine.compareScreenshots({
      before: { data: 'test' },
      after: { data: 'test' }
    });
    expect(diff).toBeDefined();
    expect(diff.type).toBe('pixel-diff');
  });

  it('should inspect DOM', async () => {
    await engine.initialize();
    const dom = await engine.inspectDOM({ url: 'https://example.com' });
    expect(dom).toBeDefined();
    expect(dom.type).toBe('dom');
  });

  it('should get accessibility tree', async () => {
    await engine.initialize();
    const tree = await engine.getAccessibilityTree({ url: 'https://example.com' });
    expect(tree).toBeDefined();
    expect(tree.type).toBe('a11y-tree');
  });
});

describe('BrowserController', () => {
  let controller;

  beforeEach(() => {
    controller = new BrowserController();
  });

  it('should initialize', async () => {
    await controller.initialize();
    expect(controller.isReady).toBe(true);
  });

  it('should navigate', async () => {
    await controller.initialize();
    const result = await controller.navigate({ url: 'https://example.com' });
    expect(result).toBeDefined();
    expect(result.url).toBe('https://example.com');
  });

  it('should click', async () => {
    await controller.initialize();
    const result = await controller.click({ selector: 'button' });
    expect(result).toBeDefined();
    expect(result.clicked).toBe(true);
  });

  it('should type', async () => {
    await controller.initialize();
    const result = await controller.type({ selector: 'input', text: 'test' });
    expect(result).toBeDefined();
    expect(result.typed).toBe(true);
  });

  it('should evaluate', async () => {
    await controller.initialize();
    const result = await controller.evaluate({ expression: '1 + 1' });
    expect(result).toBeDefined();
  });
});

describe('AgentOrchestrator', () => {
  let orchestrator;

  beforeEach(() => {
    orchestrator = new AgentOrchestrator();
  });

  it('should initialize', async () => {
    await orchestrator.initialize();
    expect(orchestrator.isReady).toBe(true);
  });

  it('should delegate task', async () => {
    await orchestrator.initialize();
    const result = await orchestrator.delegate({
      task: 'Test task',
      agentType: 'general-purpose'
    });
    expect(result).toBeDefined();
    expect(result.status).toBe('delegated');
  });

  it('should get status', async () => {
    await orchestrator.initialize();
    const status = await orchestrator.getStatus();
    expect(status).toBeDefined();
    expect(status.ready).toBe(true);
  });

  it('should terminate agent', async () => {
    await orchestrator.initialize();
    // First delegate a task to get an agent ID
    const delegateResult = await orchestrator.delegate({
      task: 'Test task for termination',
      agentType: 'general-purpose'
    });
    // Now terminate that agent
    const result = await orchestrator.terminate({ agentId: delegateResult.taskId });
    expect(result).toBeDefined();
    expect(result.status).toBe('terminated');
  });
});

describe('MemoryManager', () => {
  let manager;

  beforeEach(() => {
    manager = new MemoryManager();
  });

  it('should initialize', async () => {
    await manager.initialize();
    expect(manager.isReady).toBe(true);
  });

  it('should store memory', async () => {
    await manager.initialize();
    const result = await manager.store({
      key: 'test',
      value: 'test value'
    });
    expect(result).toBeDefined();
    expect(result.key).toBe('test');
  });

  it('should search memories', async () => {
    await manager.initialize();
    await manager.store({
      key: 'test',
      value: 'test value'
    });
    const results = await manager.search({ query: 'test' });
    expect(results).toBeDefined();
    expect(results.length).toBeGreaterThan(0);
  });

  it('should recall memories', async () => {
    await manager.initialize();
    await manager.store({
      key: 'test',
      value: 'test value',
      metadata: { resourceId: 'test-resource' }
    });
    const results = await manager.recall({ resourceId: 'test-resource' });
    expect(results).toBeDefined();
    expect(results.length).toBeGreaterThan(0);
  });

  it('should delete memory', async () => {
    await manager.initialize();
    await manager.store({
      key: 'test',
      value: 'test value'
    });
    const result = await manager.delete({ key: 'test' });
    expect(result).toBeDefined();
    expect(result.deleted).toBe(true);
  });
});

describe('HardwareInterface', () => {
  let hwInterface;

  beforeEach(() => {
    hwInterface = new HardwareInterface();
  });

  it('should initialize', async () => {
    await hwInterface.initialize();
    expect(hwInterface.isReady).toBe(true);
  });

  it('should list devices', async () => {
    await hwInterface.initialize();
    const devices = await hwInterface.listDevices();
    expect(devices).toBeDefined();
  });

  it('should capture from Android', async () => {
    await hwInterface.initialize();
    const capture = await hwInterface.capture({ deviceType: 'android' });
    expect(capture).toBeDefined();
    expect(capture.type).toBe('android');
  });

  it('should connect to device', async () => {
    await hwInterface.initialize();
    const device = await hwInterface.connect({
      deviceType: 'android',
      deviceSerial: 'test-serial'
    });
    expect(device).toBeDefined();
    expect(device.connected).toBe(true);
  });
});

describe('AIGeneration', () => {
  let generation;

  beforeEach(() => {
    generation = new AIGeneration();
  });

  it('should initialize', async () => {
    await generation.initialize();
    expect(generation.isReady).toBe(true);
  });

  it('should generate image', async () => {
    await generation.initialize();
    const result = await generation.generateImage({
      prompt: 'Test image',
      style: 'realistic'
    });
    expect(result).toBeDefined();
    expect(result.type).toBe('image');
  });

  it('should generate video', async () => {
    await generation.initialize();
    const result = await generation.generateVideo({
      prompt: 'Test video',
      duration: 5
    });
    expect(result).toBeDefined();
    expect(result.type).toBe('video');
  });

  it('should generate audio', async () => {
    await generation.initialize();
    const result = await generation.generateAudio({
      text: 'Test audio',
      voice: 'default'
    });
    expect(result).toBeDefined();
    expect(result.type).toBe('audio');
  });

  it('should generate text', async () => {
    await generation.initialize();
    const result = await generation.generateText({
      prompt: 'Test text',
      model: 'qwen3:14b'
    });
    expect(result).toBeDefined();
    expect(result.type).toBe('text');
  });

  it('should generate embedding', async () => {
    await generation.initialize();
    const result = await generation.generateEmbedding({
      text: 'Test embedding'
    });
    expect(result).toBeDefined();
    expect(result.type).toBe('embedding');
  });
});

describe('Dashboard', () => {
  let dashboard;

  beforeEach(() => {
    dashboard = new Dashboard();
  });

  it('should initialize', async () => {
    await dashboard.initialize();
    expect(dashboard.isReady).toBe(true);
  });

  it('should collect metrics', async () => {
    await dashboard.initialize();
    const metrics = dashboard.collectMetrics();
    expect(metrics).toBeDefined();
    expect(metrics.agiVision).toBeDefined();
  });

  it('should get metrics', async () => {
    await dashboard.initialize();
    const metrics = await dashboard.getMetrics();
    expect(metrics).toBeDefined();
    expect(metrics.ready).toBe(true);
  });

  it('should record event', async () => {
    await dashboard.initialize();
    const event = dashboard.recordEvent({
      type: 'test',
      message: 'Test event'
    });
    expect(event).toBeDefined();
    expect(event.type).toBe('test');
  });

  it('should get events', async () => {
    await dashboard.initialize();
    dashboard.recordEvent({
      type: 'test',
      message: 'Test event'
    });
    const events = dashboard.getEvents({});
    expect(events).toBeDefined();
    expect(events.length).toBeGreaterThan(0);
  });

  it('should get system health', async () => {
    await dashboard.initialize();
    const health = await dashboard.getSystemHealth();
    expect(health).toBeDefined();
    expect(health.status).toBe('healthy');
  });
});
