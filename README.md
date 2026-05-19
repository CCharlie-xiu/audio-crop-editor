# 音频版裁剪

上传音频 → 自动转写为文字 → 选择想要的段落 → 一键裁剪音频。

## 快速开始

### 前置要求

- Node.js 18+
- Python 3.10+
- FFmpeg（[下载](https://ffmpeg.org/download.html)）
- 首次运行需联网下载模型（~1GB，仅一次）

### 安装

```bash
# 1. 安装后端依赖
cd server
pip install -r requirements.txt

# 2. 安装前端依赖
cd ../client
npm install

# 3. 启动（开两个终端）
cd server && uvicorn app.main:app --reload --port 5200
cd client && npm run dev
```

访问 http://localhost:5173

### Usage

1. 拖拽或点击上传音频文件（MP3 / WAV / M4A / OGG）
2. 等待自动转写完成（首次会下载模型）
3. 点击文字段落选择/取消选择
4. 点击"裁剪选中"按钮
5. 下载裁剪后的音频

### 技术栈

- **前端**: React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + wavesurfer.js
- **后端**: Python FastAPI
- **转写**: faster-whisper（本地运行，免费，无需 API Key）
- **裁剪**: FFmpeg
