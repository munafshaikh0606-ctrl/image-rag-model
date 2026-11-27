# AI Image RAG — Frontend

React frontend for the RAG-Based Image Generation Chatbot.

## Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite 8 | App framework & bundler |
| Tailwind CSS v4 | Utility styling |
| Framer Motion | Animations |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| React Hot Toast | Notifications |
| React Icons | Icon set |

## Screens

| Route | Page |
|-------|------|
| `/dashboard` | Stats overview + quick actions |
| `/chat` | Chat window + live image panel |
| `/history` | Chat history (search, rename, delete) |
| `/images` | Image gallery (download, delete) |
| `/upload` | Drag-and-drop file upload |
| `/knowledge` | Knowledge base document manager |
| `/settings` | API URL, style defaults, data management |

## Running

```bash
# Install dependencies
npm install

# Start dev server (proxies /api → localhost:8000)
npm run dev

# Production build
npm run build
```

The dev server runs on **http://localhost:3000** and proxies all `/api/*`
requests to `http://localhost:8000` (the FastAPI backend).

## Environment

```
VITE_API_URL=http://localhost:8000
```

Create a `.env` file in this folder (already created). Change the URL if
your backend runs on a different port.

## Backend CORS

Add CORS middleware to `app/main.py` so the browser can reach the API:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## API endpoints used

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/chat-image` | Send chat message, receive image |
| POST | `/api/generate-image` | Direct image generation |
| POST | `/api/upload` | Upload file to knowledge base |
| GET | `/api/documents` | List uploaded documents |
| DELETE | `/api/documents/:id` | Remove document |
| GET | `/api/images/history` | Image generation history |
| DELETE | `/api/images/:id` | Delete image |

## Project Structure

```
src/
├── App.jsx               # Router + lazy loading
├── main.jsx
├── index.css             # Global styles + design tokens
├── context/
│   └── ChatContext.jsx   # Global state (sessions, images, send)
├── layouts/
│   └── MainLayout.jsx    # Sidebar + Outlet wrapper
├── components/
│   ├── Sidebar.jsx       # Collapsible nav sidebar
│   ├── ChatWindow.jsx    # Message list + input bar
│   ├── MessageBubble.jsx # User/AI message + image display
│   ├── ImagePanel.jsx    # Right panel for generated images
│   ├── ImageCard.jsx     # Gallery card with actions
│   └── UploadArea.jsx    # Drag-and-drop uploader
├── pages/
│   ├── Dashboard.jsx
│   ├── Chat.jsx
│   ├── ChatHistory.jsx
│   ├── ImageHistory.jsx
│   ├── KnowledgeBase.jsx
│   ├── Upload.jsx
│   └── Settings.jsx
└── services/
    └── api.js            # Centralized Axios client
```
