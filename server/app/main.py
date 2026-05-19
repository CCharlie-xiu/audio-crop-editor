import threading
import time

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import upload, transcribe, crop
from .utils.task_store import cleanup_old_tasks

app = FastAPI(title="音频版裁剪", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(transcribe.router, prefix="/api")
app.include_router(crop.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# Periodic cleanup in background thread
def _cleanup_loop():
    while True:
        time.sleep(300)  # every 5 min
        cleanup_old_tasks()


threading.Thread(target=_cleanup_loop, daemon=True).start()
