# AGI Vision System — Documentation

## Architecture

```
INPUT LAYER → PERCEPTION LAYER → ANALYSIS LAYER → REASONING LAYER → ACTION LAYER → MEMORY LAYER
```

## Modules

### Perception Engine
- Screenshot capture from multiple sources (browser, Android, native, Electron, desktop)
- Pixel-level comparison with exact change detection
- DOM inspection and accessibility tree retrieval
- Text extraction via OCR

### Browser Controller
- Chrome DevTools Protocol integration
- Navigation, click, type, evaluate
- Console message and network request capture
- Performance metrics and Core Web Vitals
- Device emulation and page resizing

### Agent Orchestrator
- Multi-agent task delegation and routing
- 35+ specialized agent types
- Task queue management and retry logic
- Agent status tracking and termination

### Memory Manager
- Persistent memory storage and retrieval
- Semantic search with vector similarity
- Qdrant integration for vector database
- Metadata filtering and recall by resource ID

### Hardware Interface
- Android device capture via ADB
- Frida instrumentation capture
- Sigrok signal capture
- GPU code object inspection

### AI Generation Engine
- Image generation (ComfyUI, HuggingFace)
- Video generation (Wan2.2, Kling, Veo)
- Audio generation (TTS, music)
- Text generation (local LLM, API)
- Embedding generation for vector search

### Dashboard Server
- Real-time metrics collection
- Event logging and history
- System health monitoring
- WebSocket support for real-time updates

## API Endpoints

### Perception
- `POST /perception/screenshot` - Capture screenshot
- `POST /perception/pixel-diff` - Compare screenshots
- `POST /perception/dom-inspect` - Inspect DOM
- `POST /perception/a11y-tree` - Get accessibility tree

### Browser
- `POST /browser/navigate` - Navigate to URL
- `POST /browser/click` - Click element
- `POST /browser/type` - Type text
- `POST /browser/evaluate` - Evaluate JavaScript

### Agents
- `POST /agents/delegate` - Delegate task to agent
- `GET /agents/status` - Get agent status
- `POST /agents/terminate` - Terminate agent

### Memory
- `POST /memory/store` - Store memory
- `GET /memory/search` - Search memories
- `GET /memory/recall` - Recall memories

### Hardware
- `POST /hardware/capture` - Capture from device
- `GET /hardware/devices` - List devices

### AI Generation
- `POST /ai/generate-image` - Generate image
- `POST /ai/generate-video` - Generate video
- `POST /ai/generate-audio` - Generate audio

### Dashboard
- `GET /dashboard` - Get dashboard data
- `GET /dashboard/metrics` - Get metrics

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   ```

3. Run tests:
   ```bash
   npm test
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and add tests
4. Submit a pull request

## License

Private — SPARK Fleet (kod-kod.ai)
