# Thermal-Vision-Fusion

## 1. Project Overview

**Project Type:** Full-stack proof-of-concept (FastAPI backend + React frontend)
**Status:** Development

A computer-vision service: a FastAPI backend fuses RGB and thermal camera frames into a single blended image, and a React + Vite frontend provides a dashboard to try it.

The `FusionService` (`backend/app/services/fuse_multispectral_frames.py`) decodes the RGB and thermal inputs with OpenCV, resizes the thermal frame to match the RGB dimensions, applies a colormap to the thermal image, and alpha-blends it onto the RGB frame. If OpenCV isn't installed, or no images are supplied, it falls back to synthetic frames/simulated output so the endpoint still returns a usable response.

## 2. Core Features

- FastAPI backend with a versioned API (`app/api/v1`) and an image-fusion service layer
- RGB + thermal frame alignment, colormap application, and alpha blending via OpenCV
- Graceful fallback to synthetic frames and mocked output when OpenCV or input images are unavailable
- React 18 + Vite single-page frontend dashboard
- Backend serves the built frontend as static files when `frontend/dist` exists, so the whole app runs as one process
- `mcp_server.py`: a stdio JSON-RPC Model Context Protocol server exposing a `fuse_multispectral_frames` tool so AI agents/clients can call the service directly
- Multi-stage Dockerfile (Node build stage + Python runtime stage) for a single deployable image

## 3. Tech Stack

| Component | Technology |
|---|---|
| Backend | FastAPI, Uvicorn, Pydantic, OpenCV, NumPy |
| Frontend | React 18, Vite |
| Packaging | Docker (multi-stage: `node:18-alpine` build + `python:3.10-slim` runtime) |

## 4. Project Structure

```
Thermal-Vision-Fusion/
├── frontend/           # React 18 + Vite client
│   ├── src/App.jsx
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── core/       # configuration
│   │   ├── api/v1/     # routes
│   │   └── services/   # fusion logic
│   ├── mcp_server.py   # MCP stdio server
│   ├── app.py          # entrypoint used by the Docker image
│   └── requirements.txt
├── Dockerfile
└── .dockerignore
```

## 5. Prerequisites

- Python 3.10+
- Node.js 18+ (for frontend dev/build)
- Docker (optional, for the packaged image)

## 6. How to Run

### Local development

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

In a separate terminal, for frontend dev with hot reload:

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
docker build -t thermal-vision-fusion .
docker run -p 8000:8000 thermal-vision-fusion
```

Then open `http://localhost:8000`.

## 7. API Documentation

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/run` | Accepts RGB and thermal frame uploads and returns the fused image (or a synthetic fallback). |
| GET | `/` | Serves the built frontend, when present. |

## 8. Environment Variables

None required — no external API keys or configurable settings are used by the fusion logic.

## 9. Known Limitations

- When OpenCV is unavailable or inputs are missing, the service silently falls back to synthetic frames rather than failing — useful for demos, but output in that mode is not a real fusion result.
- No automated tests currently exist in the repository (`backend/test/` is present but empty).

## License

No LICENSE file is present in this repository.
