#!/bin/bash

# CosyVoice 2.0 部署脚本
# 适用于 macOS/Linux 系统

set -e

echo "=========================================="
echo "    CosyVoice 2.0 部署脚本"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
PROJECT_DIR="/Users/apple/AI/cosyvoice"
MODEL_DIR="pretrained_models/Fun-CosyVoice3.0.5B"
CONDA_ENV_NAME="cosyvoice"

# 步骤 1: 检查环境
echo -e "${BLUE}[步骤 1/6]${NC} 检查环境...${NC}"

# 检查 CUDA
if command -v nvidia-smi &> /dev/null; then
    echo -e "${GREEN}✓${NC} NVIDIA GPU 已检测"
    GPU_TYPE="cuda"
else
    echo -e "${YELLOW}⚠${NC} 未检测到 NVIDIA GPU，将使用 CPU 模式"
    echo -e "${YELLOW}⚠${NC} CPU 模式运行速度较慢，建议使用 GPU 加速${NC}"
    GPU_TYPE="cpu"
fi

# 检查 Docker
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker 已安装"
    USE_DOCKER=true
else
    echo -e "${YELLOW}⚠${NC} Docker 未安装，将使用本地部署${NC}"
    USE_DOCKER=false
fi

echo ""

# 步骤 2: 克隆项目
echo -e "${BLUE}[步骤 2/6]${NC} 克隆 CosyVoice 项目...${NC}"

if [ -d "$PROJECT_DIR" ]; then
    echo -e "${GREEN}✓${NC} 项目目录已存在"
else
    if [ "$USE_DOCKER" = true ]; then
        echo -e "使用 Docker 部署，跳过克隆"
        PROJECT_DIR="/tmp/cosyvoice-docker"
    else
        git clone --recursive https://github.com/FunAudioLLM/CosyVoice.git "$PROJECT_DIR"
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓${NC} 项目克隆成功"
        else
            echo -e "${YELLOW}✗${NC} 项目克隆失败，请检查网络连接"
            exit 1
        fi
    fi
fi

echo ""

# 步骤 3: 创建 Conda 环境
echo -e "${BLUE}[步骤 3/6]${NC} 创建 Conda 环境...${NC}"

if [ "$USE_DOCKER" = true ]; then
    echo -e "Docker 模式，跳过 Conda 创建"
else
    # 检查 conda
    if command -v conda &> /dev/null; then
        echo -e "${GREEN}✓${NC} Conda 已安装"
    else
        echo -e "${YELLOW}⚠${NC} Conda 未安装"
        echo -e "${BLUE}请先安装 Miniconda:${NC}"
        echo -e "  curl -O /tmp/miniconda.sh https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-x86_64.sh"
        echo -e "  bash /tmp/miniconda.sh"
        echo -e "${YELLOW}安装完成后，重新运行此脚本${NC}"
        exit 1
    fi

    # 创建环境
    conda create -y -n "$CONDA_ENV_NAME" python=3.10
    if [ $? -ne 0 ]; then
        echo -e "${YELLOW}✗${NC} Conda 环境创建失败"
        exit 1
    fi

    echo -e "${GREEN}✓${NC} Conda 环境 $CONDA_ENV_NAME 创建成功"
fi

echo ""

# 步骤 4: 安装 Python 依赖
echo -e "${BLUE}[步骤 4/6]${NC} 安装 Python 依赖...${NC}"

if [ "$USE_DOCKER" = true ]; then
    echo -e "Docker 模式，依赖已预装"
else
    cd "$PROJECT_DIR"
    conda run -n "$CONDA_ENV_NAME" pip install torch torchaudio transformers numpy scipy librosa gradio fastapi uvicorn

    if [ $? -ne 0 ]; then
        echo -e "${YELLOW}✗${NC} 依赖安装失败"
        exit 1
    fi

    echo -e "${GREEN}✓${NC} Python 依赖安装成功"
fi

echo ""

# 步骤 5: 下载模型
echo -e "${BLUE}[步骤 5/6]${NC} 下载 CosyVoice 模型...${NC}"

if [ "$USE_DOCKER" = true ]; then
    echo -e "Docker 模式，跳过模型下载"
else
    cd "$PROJECT_DIR"
    # 先安装 modelscope
    echo -e "安装 modelscope..."
    conda run -n "$CONDA_ENV_NAME" pip install modelscope -i https://mirrors.aliyun.com/pypi/simple/ --trusted-host=mirrors.aliyun.com

    if [ $? -ne 0 ]; then
        echo -e "${YELLOW}✗${NC} modelscope 安装失败"
        exit 1
    fi

    # 检查模型是否已存在
    if [ -d "$MODEL_DIR" ]; then
        echo -e "${GREEN}✓${NC} 模型已存在"
    else
        echo -e "${YELLOW}⚠${NC} 模型不存在，正在下载..."

        # 使用 modelscope 下载
        conda run -n "$CONDA_ENV_NAME" python3 -c "
from modelscope import snapshot_download
snapshot_download('FunAudioLLM/Fun-CosyVoice3.0.5B', local_dir='$MODEL_DIR', repo_type='model')
print('模型下载完成！')
"

        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓${NC} 模型下载成功"
        else
            echo -e "${YELLOW}✗${NC} 模型下载失败"
            exit 1
        fi
    fi
fi

echo ""

# 步骤 6: 运行 Web UI
echo -e "${BLUE}[步骤 6/6]${NC} 启动 Web UI...${NC}"

START_CMD=""

if [ "$USE_DOCKER" = true ]; then
    # Docker 模式
    cd "$PROJECT_DIR/docker"
    echo -e "${GREEN}启动 Docker 容器...${NC}"
    echo -e "${YELLOW}构建镜像可能需要几分钟...${NC}"
    echo -e "${BLUE}启动命令: docker-compose up${NC}"
    echo -e "${YELLOW}启动后，访问: http://localhost:7860${NC}"
    START_CMD="docker-compose up"
else
    # 本地模式
    cd "$PROJECT_DIR"

    if [ "$GPU_TYPE" = "cuda" ]; then
        # GPU 模式
        echo -e "${GREEN}✓${NC} 检测到 GPU，使用 vLLM 运行${NC}"
        START_CMD="conda run -n $CONDA_ENV_NAME python vllm_example.py --port 7860 --model_dir $MODEL_DIR"
    else
        # CPU 模式
        echo -e "${YELLOW}⚠${NC} 使用 CPU 模式（速度较慢）${NC}"
        START_CMD="conda run -n $CONDA_ENV_NAME python vllm_example.py --port 7860 --model_dir $MODEL_DIR"
    fi
fi

echo ""
echo -e "${BLUE}启动命令:${NC}"
echo -e "${YELLOW}$START_CMD${NC}"
echo ""

# 询问是否启动
read -p "是否立即启动 Web UI? (y/n) " -n 1 -r 1 -e
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${GREEN}正在启动 Web UI...${NC}"

    if [ "$USE_DOCKER" = true ]; then
        cd "$PROJECT_DIR/docker"
        docker-compose up
    else
        cd "$PROJECT_DIR"
        $START_CMD
    fi

    if [ $? -eq 0 ]; then
        echo ""
        echo -e "${GREEN}=========================================="
        echo -e "${GREEN}    🎉 CosyVoice 部署成功！"
        echo -e "${GREEN}=========================================="
        echo ""
        echo -e "${BLUE}Web UI 访问地址: http://localhost:7860${NC}"
        echo ""
        echo -e "${YELLOW}停止服务: Ctrl+C${NC}"
        echo -e "${YELLOW}重启服务: 重新运行此脚本${NC}"
        echo ""

        # 保持服务运行
        exec bash
    else
        echo -e "${YELLOW}启动失败，请检查错误信息${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}已跳过启动${NC}"
    echo ""
    echo -e "${GREEN}=========================================="
    echo -e "${GREEN}    📝 CosyVoice 部署脚本准备完成！"
    echo -e "${GREEN}=========================================="
    echo ""
    echo -e "${BLUE}手动启动 Web UI 的命令:${NC}"
    echo -e "${YELLOW}cd $PROJECT_DIR && conda run -n $CONDA_ENV_NAME python vllm_example.py --port 7860 --model_dir $MODEL_DIR${NC}"
    echo ""
    echo -e "${YELLOW}或使用 GPU 加速（需要 NVIDIA GPU）:${NC}"
    echo -e "${YELLOW}修改脚本中的 GPU_TYPE=cuda${NC}"
    echo ""
fi
