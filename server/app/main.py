import os
import threading
import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .routers import upload, transcribe, crop
from .utils.task_store import cleanup_old_tasks

app = FastAPI(title="音频版裁剪", version="1.0.0")

# In production (Docker), allow all origins since we serve on same port
# In dev, allow Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(transcribe.router, prefix="/api")
app.include_router(crop.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# Serve frontend static files in production
frontend_dist = Path(__file__).resolve().parent.parent.parent / "client" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="frontend")


# Periodic cleanup in background thread
def _cleanup_loop():
    while True:
        time.sleep(300)
        cleanup_old_tasks()


threading.Thread(target=_cleanup_loop, daemon=True).start()
