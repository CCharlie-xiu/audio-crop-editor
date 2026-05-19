# ========== Stage 1: Build frontend ==========
FROM node:20-alpine AS frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ========== Stage 2: Backend + runtime ==========
FROM python:3.12-slim

# Install FFmpeg
RUN apt-get update && apt-get install -y ffmpeg --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/server

# Install Python deps
COPY server/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY server/ ./

# Copy built frontend
COPY --from=frontend /app/client/dist /app/client/dist

# Model cache location (mount a volume here in production)
ENV HF_HUB_CACHE=/app/models
ENV PYTHONUNBUFFERED=1

EXPOSE 5200

# Model auto-downloads on first request (~1GB)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "5200"]
