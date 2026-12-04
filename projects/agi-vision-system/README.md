# AGI Vision System

**Real-time multi-source visual analysis platform for AGI perception**

A 7-layer architecture that ingests, perceives, analyzes, reasons, acts, and remembers — bridging browser automation, hardware capture, multi-agent orchestration, persistent memory, AI generation, and real-time dashboard monitoring.

---

## Architecture

```
INPUT LAYER → PERCEPTION LAYER → ANALYSIS LAYER → REASONING LAYER → ACTION LAYER → MEMORY LAYER
```

### Layer Overview

| Layer | Module | Purpose |
|-------|--------|---------|
| **Input** | Browser, Hardware, Perception | Capture visual data from multiple sources |
| **Perception** | Screenshot, DOM, A11y Tree | Extract structured visual information |
| **Analysis** | Pixel Diff, Text Extraction | Compare, detect changes, extract content |
| **Reasoning** | Agent Orchestration | Delegate tasks to specialized agents |
| **Action** | Browser Control, Hardware | Execute actions on live targets |
| **Memory** | Vector Store, Semantic Search | Persist and recall knowledge |
| **Dashboard** | Metrics, Events, WebSocket | Real-time monitoring and observability |

---

## Features

### Multi-Source Capture
- **Browser**: Full-page and viewport screenshots via Chrome DevTools Protocol
- **Android**: ADB-based screen capture and device control
- **Native**: Desktop application window capture
- **Electron**: Electron app inspection and capture
- **Hardware**: ADB, Frida, sigrok, GPU capture

### Visual Analysis
- **Pixel-level comparison**: Detect changes between screenshots
- **DOM inspection**: Extract structured HTML content
- **Accessibility tree**: Read a11y trees for screen reader analysis
- **Text extraction**: OCR and text extraction from images

### Multi-Agent Orchestration
- **32 agent types**: researcher, e2e-master, design-system-prime, senior-software-engineer, etc.
- **Task delegation**: Assign tasks with priority and retry logic (3 retries)
- **Concurrent execution**: Run up to 10 agents simultaneously
- **Task queue**: Manage pending and in-progress tasks

### Persistent Memory
- **Vector similarity search**: Cosine similarity with 1536-dim vectors
- **Semantic recall**: Search by query, resource ID, or metadata filter
- **Qdrant integration**: Production-ready vector database support
- **Metadata filtering**: Filter memories by type, source, or custom attributes

### AI Generation
- **Image generation**: Text-to-image via ComfyUI or HuggingFace
- **Video generation**: Text-to-video generation
- **Audio generation**: Text-to-speech via local LLM
- **Text generation**: LLM-powered text generation
- **Embedding generation**: Vector embeddings for memory storage

### Real-Time Dashboard
- **System metrics**: CPU, memory, disk, network, GPU monitoring
- **Per-layer stats**: Track each layer's performance independently
- **Event logging**: Record and query events from all layers
- **WebSocket support**: Real-time event streaming to clients

---

## API Endpoints

### Perception
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/perception/screenshot` | Capture screenshot from browser/Android/native |
| POST | `/perception/compare` | Compare two screenshots (pixel-level diff) |
| POST | `/perception/dom` | Inspect DOM structure |
| POST | `/perception/a11y` | Get accessibility tree |
| POST | `/perception/extract-text` | Extract text from image |

### Browser
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/browser/navigate` | Navigate to URL |
| POST | `/browser/click` | Click element by selector |
| POST | `/browser/type` | Type text into input |
| POST | `/browser/evaluate` | Execute JavaScript |
| POST | `/browser/screenshot` | Take screenshot |
| POST | `/browser/console` | Get console messages |
| POST | `/browser/network` | Get network requests |
| POST | `/browser/performance` | Get performance metrics |

### Agents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/agents/delegate` | Delegate task to agent |
| GET | `/agents/status` | Get agent pool status |
| POST | `/agents/terminate` | Terminate agent |
| GET | `/agents/tasks` | List all tasks |

### Memory
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/memory/store` | Store memory entry |
| POST | `/memory/search` | Search memories by query |
| POST | `/memory/recall` | Recall memories by resource ID |
| POST | `/memory/delete` | Delete memory |
| POST | `/memory/update` | Update memory |
| GET | `/memory/count` | Get memory count |

### Hardware
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/hardware/capture` | Capture from Android/native device |
| POST | `/hardware/connect` | Connect to device |
| POST | `/hardware/disconnect` | Disconnect from device |
| GET | `/hardware/devices` | List connected devices |

### AI Generation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/generate-image` | Generate image from text prompt |
| POST | `/ai/generate-video` | Generate video from text prompt |
| POST | `/ai/generate-audio` | Generate audio from text |
| POST | `/ai/generate-text` | Generate text via LLM |
| POST | `/ai/generate-embedding` | Generate vector embedding |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/metrics` | Get system metrics |
| POST | `/dashboard/event` | Record event |
| GET | `/dashboard/events` | Get event history |
| GET | `/dashboard/health` | Get system health |
| GET | `/dashboard/ws` | WebSocket endpoint for real-time events |

### Poker Dashboard (Right-Side Board)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/poker/dashboard` | Get full poker dashboard state |
| POST | `/poker/update-hand` | Update hand state (hole, board, pot) |
| POST | `/poker/update-decision` | Update strategy decision (action, confidence) |
| GET | `/poker/status` | Get poker dashboard status |
| GET | `/poker-dashboard.html` | Interactive HTML dashboard (right-side board) |

**Poker Dashboard displays:**
- Hole cards (consistent card images with rank/suit/color)
- Board cards (flop/turn/river)
- APO score (hand strength 0-100)
- Brain score (strategy engine confidence 0-100)
- Current action (fold/check/call/raise)
- Hand history (last 5 hands)

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | System health check |

---

## Deployment

### Docker Compose

```bash
docker compose up -d
```

**Services:**
- `agi-vision` — Main API server (port 3000)
- `qdrant` — Vector database (port 6333)
- `nginx` — Reverse proxy (port 80)

### Manual Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

---

## Configuration

Environment variables (`.env` or environment):

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | API server port |
| `NODE_ENV` | `development` | Environment (development/production) |
| `MEMORY_QDRANT_URL` | `http://localhost:6333` | Qdrant vector database URL |
| `HARDWARE_ADB_HOST` | `localhost` | ADB server host |
| `AI_COMFYUI_URL` | (empty) | ComfyUI server URL |

---

## Project Structure

```
agi-vision-system/
├── src/
│   ├── index.js              # Main entry point
│   ├── config/
│   │   └── index.js          # Configuration management
│   ├── perception/
│   │   └── engine.js         # Screenshot, DOM, A11y, text extraction
│   ├── browser/
│   │   └── controller.js     # Browser automation (CDP)
│   ├── agents/
│   │   └── orchestrator.js   # Multi-agent orchestration
│   ├── memory/
│   │   └── manager.js        # Memory storage and semantic search
│   ├── hardware/
│   │   └── interface.js      # ADB, Frida, sigrok, GPU capture
│   ├── ai-generation/
│   │   └── engine.js         # Image, video, audio, text generation
│   ├── dashboard/
│   │   └── server.js         # Metrics, events, WebSocket
│   └── utils/
│       ├── logger.js         # Winston-based structured logging
│       └── index.js          # Utility functions
├── tests/
│   ├── index.test.js         # Unit tests (35 tests)
│   └── integration.test.js   # Integration tests (10 tests)
├── docker-compose.yml        # Docker Compose deployment
├── Dockerfile                # Production Docker image
├── nginx.conf                # Nginx reverse proxy config
└── package.json              # Project dependencies
```

---

## Testing

### Unit Tests
```bash
npm test
```

35 unit tests across all 7 modules:
- PerceptionEngine (5 tests)
- BrowserController (5 tests)
- AgentOrchestrator (4 tests)
- MemoryManager (5 tests)
- HardwareInterface (4 tests)
- AIGeneration (5 tests)
- Dashboard (6 tests)

### Integration Tests
```bash
npm test -- tests/integration.test.js
```

10 integration tests verifying cross-layer workflows:
- Screenshot → Memory storage
- Task delegation → Memory storage
- Image generation → Memory storage
- Hardware capture → Memory storage
- Dashboard event recording
- Concurrent operations
- System health reporting

---

## Security

- **Private repository**: This project is private and not publicly accessible
- **Rate limiting**: Nginx reverse proxy enforces rate limiting
- **Security headers**: X-Frame-Options, X-Content-Type-Options, etc.
- **WebSocket authentication**: WebSocket endpoint requires authentication (TODO)
- **API key authentication**: REST API endpoints require API key (TODO)

---

## License

**PRIVATE-SPARK** — All rights reserved. This software is proprietary and confidential.

---

## Credits

Built on SPARK fleet infrastructure with:
- **Hardware**: GB10 Grace-Blackwell nodes (spark1, spark2, spark3)
- **Models**: Qwen3.6-27B-uncensored, AEON-ultimate, local Ollama lanes
- **Vector DB**: Qdrant (port 6333)
- **Browser**: Puppeteer + Chrome DevTools Protocol
- **Hardware**: ADB, Frida, sigrok, NVIDIA GPU

---

*Last updated: 2026-12-04*
