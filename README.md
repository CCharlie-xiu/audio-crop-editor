# 音频版裁剪

上传音频，边听边标记保留段落，一键裁剪下载。

## 工作方式

1. 上传音频文件（MP3 / WAV / M4A / OGG）
2. 按 ▶ **播放** — 正常听过的段落自动标记为<span style="color:#10B981">绿色保留</span>
3. 不想保留的地方按 ⏭ **跳过** 即可
4. 播放完后点击 **保存裁剪**，自动裁剪只保留绿色段
5. 下载最终音频

## 快速开始

```bash
cd client
npm install
npm run dev
```

访问 http://localhost:5173

无需后端，纯浏览器运行。音频裁剪在浏览器内通过 FFmpeg.wasm 完成。

## 技术栈

- **React 19 + Vite 6 + TypeScript + Tailwind CSS v4**
- **wavesurfer.js** — 音频波形可视化
- **FFmpeg.wasm** — 浏览器端音频裁剪（WebAssembly）
