# CosyVoice 2.0 部署指南

## 📋 项目简介

CosyVoice 2.0 是一个开源的中文语音合成（TTS）系统，基于大语言模型（LLM），支持：
- **18+ 种语言**（包括中文普通话及方言）
- **零样本语音克隆**
- **高自然度的语音输出**
- **情感控制**（温柔、活泼等）

---

## 🚀 快速开始

### 方法一：自动部署脚本（推荐）

1. **运行部署脚本**
```bash
cd /Users/apple/AI/claude/server
bash scripts/deploy-cosyvoice.sh
```

2. **访问 Web UI**
- 启动后访问：http://localhost:7860
- 输入文本即可生成语音

### 方法二：Docker 部署

```bash
cd /Users/apple/AI/claude/server/cosyvoice/docker
docker-compose up
```

---

## 📖 系统要求

### 最低配置

| 组件 | CPU | GPU |
|--------|-----|-----|
| CPU | 4 核 | 不推荐 |
| RAM | 16GB | 不推荐 |
| 磁盘空间 | 50GB | 推荐 |

### 推荐配置（GPU 加速）

| 组件 | 要求 |
|--------|------|
| GPU | NVIDIA RTX 3060 或更高 |
| VRAM | 12GB 或以上 |
| CUDA | 12.x |
| RAM | 32GB 或以上 |

---

## 🔧 高级配置

### 修改脚本配置

编辑 `/Users/apple/AI/claude/server/scripts/deploy-cosyvoice.sh`：

```bash
# 项目目录
PROJECT_DIR="/Users/apple/AI/cosyvoice"

# GPU 模式（有 NVIDIA GPU 时设置）
# GPU_TYPE="cuda"  # 使用 GPU
# GPU_TYPE="cpu"   # 使用 CPU

# 使用 Docker 部署（可选）
# USE_DOCKER=true   # true = 使用 Docker, false = 本地部署

# 端口
WEB_PORT=7860
```

---

## 📝 使用说明

### Web UI 功能

1. **文本输入**：在文本框输入要朗读的内容
2. **语言选择**：选择中文或方言
3. **情感控制**：选择语音风格（默认/悲伤等）
4. **生成按钮**：点击生成音频
5. **下载**：下载生成的 MP3 文件

### API 接口使用

CosyVoice 提供了 FastAPI 服务端，可以集成到你的应用：

```bash
# 激活环境
conda activate cosyvoice

# 启动 FastAPI 服务（需要提前安装依赖）
cd /Users/apple/AI/claude/server/cosyvoice
python3 vllm_example.py --port 7860 --model_dir pretrained_models/Fun-CosyVoice3.0.5B
```

---

## ⚠️ 常见问题

### 1. 显存不足
```bash
# 错误信息：CUDA out of memory
# 解决方案：减小批次大小或使用 CPU 模式
```

### 2. 端口冲突
```bash
# 错误信息：Address already in use
# 解决方案：修改脚本中的 WEB_PORT=7860 为其他端口
```

### 3. 下载模型失败
```bash
# 解决方案：手动从 ModelScope 下载模型
# 下载地址：https://www.modelscope.cn/models/FunAudioLLM/Fun-CosyVoice3.0.5B
```

---

## 🎯 性能优化

### GPU 加速

```bash
# 修改脚本配置
GPU_TYPE="cuda"

# 或在启动后使用 GPU 加速
export CUDA_VISIBLE_DEVICES=0
conda run -n cosyvoice python vllm_example.py --port 7860
```

---

## 📚 相关链接

- **GitHub 仓库**：https://github.com/FunAudioLLM/CosyVoice
- **Demo 网站**：https://funaudiollm.github.io/cosyvoice3/
- **论文**：https://arxiv.org/pdf/2412.10117
- **中文评测**：搜索"CosyVoice 2.0 中文评测"

---

## 💡 技术支持

如遇到问题：
1. 查看项目 GitHub Issues
2. 搜索错误信息 + CosyVoice
3. 查阅 README.md 中的详细文档
