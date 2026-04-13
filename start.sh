#!/bin/bash

# 星宠课堂 一键启动脚本 (Mac / Linux)
# 使用方法: 双击运行 或 bash start.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo "================================================"
echo "  🌟 星宠课堂 ClassPet — 一键启动"
echo "================================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 未检测到 Node.js！${NC}"
    echo ""
    echo "请先安装 Node.js: https://nodejs.org"
    echo "下载 LTS 版本安装后重新运行此脚本"
    echo ""
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node --version) 已安装${NC}"

# Install backend deps
if [ ! -d "$BACKEND_DIR/node_modules" ]; then
    echo ""
    echo -e "${YELLOW}📦 首次运行，安装后端依赖（约1分钟）...${NC}"
    cd "$BACKEND_DIR" && npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ 后端依赖安装失败！${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ 后端依赖安装完成${NC}"
fi

# Install frontend deps
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo ""
    echo -e "${YELLOW}📦 首次运行，安装前端依赖（约1分钟）...${NC}"
    cd "$FRONTEND_DIR" && npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ 前端依赖安装失败！${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ 前端依赖安装完成${NC}"
fi

# Create .env if not exists
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo ""
    echo -e "${YELLOW}⚙️  创建配置文件...${NC}"
    cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
    echo -e "${GREEN}✅ 配置文件已创建${NC}"
fi

# Kill existing processes on those ports
echo ""
echo -e "${YELLOW}🔄 清理旧进程...${NC}"
lsof -ti:3001 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null
sleep 1

echo ""
echo "================================================"
echo -e "  ${BLUE}🚀 正在启动服务...${NC}"
echo "================================================"
echo ""
echo -e "  后端 API:  ${GREEN}http://localhost:3001${NC}"
echo -e "  前端页面:  ${GREEN}http://localhost:5173${NC}"
echo ""

# Start backend
cd "$BACKEND_DIR"
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS - open new Terminal window
    osascript -e "tell app \"Terminal\" to do script \"cd '$BACKEND_DIR' && echo '🔧 后端启动中...' && node server.js\""
else
    # Linux - try common terminal emulators
    if command -v gnome-terminal &> /dev/null; then
        gnome-terminal -- bash -c "cd '$BACKEND_DIR' && node server.js; exec bash"
    elif command -v xterm &> /dev/null; then
        xterm -title "星宠课堂-后端" -e "cd '$BACKEND_DIR' && node server.js" &
    else
        # Fallback: run in background
        nohup node "$BACKEND_DIR/server.js" > /tmp/classpet-backend.log 2>&1 &
        echo -e "${YELLOW}后端在后台运行，日志: /tmp/classpet-backend.log${NC}"
    fi
fi

# Wait for backend
echo -e "${YELLOW}⏳ 等待后端启动...${NC}"
for i in {1..10}; do
    sleep 1
    if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ 后端已就绪${NC}"
        break
    fi
    if [ $i -eq 10 ]; then
        echo -e "${YELLOW}⚠️  后端可能还在启动，继续等待...${NC}"
    fi
done

# Start frontend
cd "$FRONTEND_DIR"
if [[ "$OSTYPE" == "darwin"* ]]; then
    osascript -e "tell app \"Terminal\" to do script \"cd '$FRONTEND_DIR' && echo '🎨 前端启动中...' && npm run dev\""
else
    if command -v gnome-terminal &> /dev/null; then
        gnome-terminal -- bash -c "cd '$FRONTEND_DIR' && npm run dev; exec bash"
    elif command -v xterm &> /dev/null; then
        xterm -title "星宠课堂-前端" -e "cd '$FRONTEND_DIR' && npm run dev" &
    else
        nohup npm --prefix "$FRONTEND_DIR" run dev > /tmp/classpet-frontend.log 2>&1 &
        echo -e "${YELLOW}前端在后台运行，日志: /tmp/classpet-frontend.log${NC}"
    fi
fi

# Wait for frontend
echo -e "${YELLOW}⏳ 等待前端启动...${NC}"
sleep 5

# Open browser
echo -e "${YELLOW}🌐 打开浏览器...${NC}"
if [[ "$OSTYPE" == "darwin"* ]]; then
    open "http://localhost:5173"
elif command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:5173"
fi

echo ""
echo "================================================"
echo -e "  ${GREEN}✅ 启动完成！${NC}"
echo "================================================"
echo ""
echo "  📌 使用说明："
echo "     - 老师：访问首页 → 老师免费注册"
echo "     - 学生：访问首页 → 学生加入班级"
echo ""
echo "  ⚠️  停止服务请运行: bash stop.sh"
echo "  或直接关闭后端和前端的终端窗口"
echo ""
