#!/bin/bash

echo ""
echo "🛑 停止星宠课堂服务..."
echo ""

lsof -ti:3001 | xargs kill -9 2>/dev/null && echo "✅ 后端服务 (3001) 已停止" || echo "ℹ️  后端未在运行"
lsof -ti:5173 | xargs kill -9 2>/dev/null && echo "✅ 前端服务 (5173) 已停止" || echo "ℹ️  前端未在运行"

echo ""
echo "所有服务已停止。"
echo ""
