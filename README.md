# 🌟 星宠课堂 (ClassPet)

> 用游戏化宠物成长机制激励学生，让每一次努力都被看见。

---

## ✨ 项目简介

**星宠课堂**是一个面向中小学班级的游戏化教学管理 Web 应用。

- **老师**创建班级、添加学生、给学生加减分
- **每个学生**拥有一只专属虚拟宠物
- **积分与签到**推动宠物成长升级（共 8 级）
- **排行榜**激励学生互相竞争进步

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + Vite |
| 路由 | React Router v6 |
| 样式 | Tailwind CSS v3 |
| 动效 | Framer Motion |
| 图表 | Recharts |
| 状态管理 | Zustand |
| 后端 | Node.js + Express |
| 数据库 | sql.js (SQLite, 纯 JS) |
| 认证 | JWT (jsonwebtoken) |
| 密码 | bcryptjs |

---

## 📁 项目结构

```
classpet/
├── backend/
│   ├── db/
│   │   ├── init.js          # 数据库初始化 (sql.js)
│   │   └── index.js         # DB 连接封装
│   ├── middleware/
│   │   ├── auth.js          # JWT 鉴权中间件
│   │   └── petSystem.js     # 宠物成长算法
│   ├── routes/
│   │   ├── auth.js          # 注册/登录/加入班级
│   │   ├── classes.js       # 班级 CRUD
│   │   ├── students.js      # 学生管理
│   │   ├── points.js        # 积分加减
│   │   ├── pets.js          # 宠物互动/签到
│   │   └── rankings.js      # 排行榜
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/          # 通用 UI 组件
    │   │   ├── pet/         # 宠物相关组件
    │   │   ├── teacher/     # 教师端组件
    │   │   └── student/     # 学生端布局
    │   ├── context/
    │   │   └── authStore.js # Zustand 认证状态
    │   ├── pages/
    │   │   ├── auth/        # 登录/注册页
    │   │   ├── teacher/     # 教师后台页面
    │   │   └── student/     # 学生端页面
    │   ├── utils/
    │   │   ├── api.js       # API 请求封装
    │   │   └── petConfig.js # 宠物配置常量
    │   ├── App.jsx          # 路由配置
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 快速启动

### 1. 克隆/下载项目后

```bash
# 安装所有依赖
npm run install:all
# 或者分别安装：
cd backend && npm install
cd ../frontend && npm install
```

### 2. 配置后端环境变量

```bash
cd backend
cp .env.example .env
# 编辑 .env，至少修改 JWT_SECRET
```

`.env` 内容：
```
PORT=3001
JWT_SECRET=your_super_secret_key_here_change_me
JWT_EXPIRES_IN=7d
DB_PATH=./db/classpet.db
NODE_ENV=development
```

### 3. 启动后端

```bash
cd backend
node server.js
# 或使用 nodemon 热重载（需先 npm install -g nodemon）
nodemon server.js
```

后端启动后输出：
```
✅ Database ready: ./db/classpet.db
🚀 ClassPet API running at http://localhost:3001
```

### 4. 启动前端（新终端）

```bash
cd frontend
npm run dev
```

前端默认在 `http://localhost:5173` 运行。

---

## 👤 使用流程

### 老师端

1. 访问 `http://localhost:5173`，点击「老师免费注册」
2. 注册时选择**教师**角色
3. 登录后进入控制台，点击「班级管理」→「新建班级」
4. 获得班级**邀请码**，分享给学生
5. 在「积分管理」或「班级详情」页给学生加减分

### 学生端

1. 访问 `http://localhost:5173`，点击「学生加入班级」
2. 注册时选择**学生**角色
3. 登录后，首页会提示输入**邀请码**加入班级
4. 加入后自动分配随机宠物
5. 每日可签到获取 +10 EXP
6. 点击宠物可触发互动对话

---

## 🗃️ 数据库设计

| 表名 | 用途 |
|------|------|
| `users` | 所有用户（老师+学生账号） |
| `classes` | 班级信息 |
| `students` | 学生档案（积分/经验/等级） |
| `pets` | 宠物信息（类型/等级/心情） |
| `point_logs` | 积分变动历史记录 |
| `checkins` | 每日签到记录 |
| `weekly_snapshots` | 每周积分快照（用于进步榜） |

---

## 🐾 宠物系统

| 等级 | 阶段 | 所需 EXP |
|------|------|---------|
| 1 | 萌芽期 | 0 |
| 2 | 成长期 | 100 |
| 3 | 活跃期 | 250 |
| 4 | 进阶期 | 450 |
| 5 | 成熟期 | 700 |
| 6 | 精英期 | 1000 |
| 7 | 传说期 | 1350 |
| 8 | 神话期 | 1750 |

**积分 → EXP 换算**：加1分 = +2 EXP

**8种宠物**：🐱小猫咪 · 🐶小狗狗 · 🐻小熊熊 · 🐧小企鹅 · 🦕小恐龙 · 🐑小绵羊 · 🐸小青蛙 · 🐹小仓鼠

---

## 📡 API 接口

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| POST | `/api/auth/join-class` | 学生加入班级 |

### 班级
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/classes` | 获取我的班级列表 |
| POST | `/api/classes` | 创建班级 |
| GET | `/api/classes/:id` | 班级详情（含学生） |
| PUT | `/api/classes/:id` | 更新班级 |
| DELETE | `/api/classes/:id` | 删除班级 |
| POST | `/api/classes/:id/regenerate-code` | 重新生成邀请码 |
| GET | `/api/classes/:id/stats` | 班级数据统计 |

### 学生
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/students` | 学生列表 |
| POST | `/api/students` | 添加学生 |
| POST | `/api/students/batch` | 批量添加学生 |
| GET | `/api/students/:id` | 学生详情 |
| PUT | `/api/students/:id` | 更新学生 |
| DELETE | `/api/students/:id` | 删除学生 |

### 积分
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/points/add` | 加分 |
| POST | `/api/points/deduct` | 扣分 |
| GET | `/api/points/logs/:studentId` | 积分历史 |
| GET | `/api/points/behavior-tags` | 行为标签列表 |

### 宠物
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/pets/:studentId` | 宠物详情 |
| POST | `/api/pets/checkin` | 每日签到 |
| POST | `/api/pets/interact` | 宠物互动 |

### 排行榜
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/rankings/points` | 积分榜 |
| GET | `/api/rankings/level` | 等级榜 |
| GET | `/api/rankings/progress` | 本周进步榜 |

---

## 🔮 后续扩展建议

1. **替换宠物素材**：在 `frontend/src/utils/petConfig.js` 中将 emoji 替换为自定义 SVG/PNG 路径
2. **多班级支持**：学生目前只能加入一个班级，可扩展为多班级
3. **积分规则配置化**：在 `backend/middleware/petSystem.js` 中调整换算比例
4. **推送通知**：加分时通过 WebSocket 实时推送给学生端
5. **班级公告**：增加老师发布公告功能
6. **成就系统**：加入成就徽章机制
7. **PostgreSQL 迁移**：将 sql.js 替换为 PostgreSQL 以支持生产环境
8. **Docker 部署**：添加 `docker-compose.yml` 一键部署
9. **宠物皮肤商店**：积分兑换宠物皮肤
10. **家长端**：添加家长角色查看孩子学习情况

---

## 🙏 注意事项

- 数据库文件存储在 `backend/db/classpet.db`，请定期备份
- `JWT_SECRET` 请务必在生产环境更改为随机字符串
- 当前为 **sql.js**（纯 JS SQLite），适合本地开发和小规模部署
- 生产环境建议迁移到 **PostgreSQL** 或 **MySQL**

---

## 📜 许可

MIT License · 仅供学习和非商业使用
