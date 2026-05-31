# 古代砻谷机模拟

通过数字化方式还原传统稻谷脱壳工艺的物理模拟系统。

## 项目简介

古代砻谷机模拟应用，通过数字化方式还原传统稻谷脱壳工艺。用户可调节砻盘间隙和转速等关键参数，系统基于简化摩擦和剥离模型实时计算脱壳率和碎米率，并通过 Canvas 动画直观展示砻盘旋转和谷壳剥离过程。

目标用户为粮食工程专业师生、传统文化爱好者以及对传统工艺感兴趣的普通用户。

## 功能特性

- 🎮 **实时物理模拟**：基于摩擦和剥离模型的实时物理计算
- 🎨 **Canvas 动画展示**：直观展示砻盘旋转、稻谷脱壳的动态过程
- ⚙️ **参数可调**：砻盘间隙（0.2-2.0mm）和转速（100-800rpm）自由调节
- 📊 **实时数据监控**：脱壳率、碎米率、处理量等关键指标实时显示
- 💾 **工艺参数保存**：保存和管理常用工艺参数配置
- 📸 **米样快照**：保存当前状态的米样快照图片
- 🎯 **预设工艺**：提供"糙米"、"精米"、"快速脱壳"等常用工艺预设
- 📱 **响应式设计**：支持桌面端、平板端和移动端

## 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 6
- **样式方案**: TailwindCSS 3
- **状态管理**: Zustand
- **Canvas 渲染**: 原生 Canvas 2D API
- **路由**: React Router 7
- **UI 图标**: Lucide React

### 后端
- **运行时**: Node.js 18+
- **Web 框架**: Express 4
- **数据库**: SQLite (sql.js)
- **中间件**: cors、morgan

## 安装和运行说明

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖
```bash
npm install
```

### 开发模式

#### 同时启动前端和后端
```bash
npm run dev
```

#### 仅启动前端开发服务器
```bash
npm run client:dev
```

#### 仅启动后端 API 服务器
```bash
npm run server:dev
```

### 生产构建
```bash
npm run build
```

### 预览构建结果
```bash
npm run preview
```

### 代码检查
```bash
# TypeScript 类型检查
npm run check

# ESLint 代码检查
npm run lint
```

## 项目结构说明

```
项目根目录/
├── api/                          # 后端 Node.js 应用
│   ├── data/                     # SQLite 数据库文件目录
│   ├── controllers/              # 路由控制器
│   │   ├── parameterController.ts
│   │   └── snapshotController.ts
│   ├── db/                       # 数据库相关
│   │   ├── dao.ts               # 数据访问对象
│   │   ├── init.ts              # 数据库初始化
│   │   └── schema.ts            # 数据库 schema
│   ├── routes/                   # 路由定义
│   │   ├── auth.ts
│   │   ├── parameters.ts
│   │   └── snapshots.ts
│   ├── app.ts                   # Express 应用配置
│   ├── index.ts                 # 服务器入口文件
│   └── server.ts                # 本地开发服务器
├── public/                       # 静态资源
│   └── favicon.svg
├── shared/                       # 共享类型定义
│   └── types.ts
├── src/                          # 前端 React 应用
│   ├── assets/                   # 静态资源
│   ├── canvas/                   # Canvas 渲染逻辑
│   │   ├── RiceMillRenderer.ts   # 砻谷机渲染器
│   │   ├── styles.ts            # 渲染样式
│   │   └── utils.ts             # 渲染工具函数
│   ├── components/               # React 组件
│   │   ├── ControlPanel.tsx     # 参数控制面板
│   │   ├── DataPanel.tsx        # 实时数据面板
│   │   ├── Empty.tsx            # 空状态组件
│   │   ├── Header.tsx           # 页头组件
│   │   ├── RiceMillCanvas.tsx   # Canvas 画布组件
│   │   └── SnapshotModal.tsx    # 快照详情弹窗
│   ├── hooks/                    # 自定义 Hooks
│   │   └── useTheme.ts          # 主题切换 Hook
│   ├── lib/                      # 工具库
│   │   └── utils.ts             # 通用工具函数
│   ├── pages/                    # 页面组件
│   │   └── Home.tsx             # 主模拟页面
│   ├── physics/                  # 物理模型
│   │   ├── HullingModel.ts      # 脱壳物理模型
│   │   ├── ParticleSystem.ts    # 粒子系统
│   │   └── constants.ts         # 物理常量
│   ├── store/                    # 状态管理
│   │   └── useSimulationStore.ts # 模拟状态 Store
│   ├── App.tsx                   # 应用根组件
│   ├── main.tsx                  # 应用入口
│   ├── index.css                 # 全局样式
│   └── vite-env.d.ts            # Vite 类型声明
├── .gitignore
├── eslint.config.js
├── index.html
├── nodemon.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## 物理模型说明

### 7.1 摩擦模型
```
摩擦力 F = μ × N
μ: 摩擦系数（与砻盘材质相关，默认0.6）
N: 正压力（与砻盘间隙成反比，与转速平方成正比）

正压力计算公式：
N = k × (ω² / g)
k: 压力系数，默认0.001
ω: 角速度 (rad/s)
g: 砻盘间隙 (mm)
```

### 7.2 剥离模型
```
脱壳概率 P_hull = 1 - exp(-α × F × t)
α: 剥离系数（稻谷品种相关），默认0.15
t: 接触时间（与转速成反比）

碎米概率 P_broken = β × (F / F_threshold)²
β: 碎米系数，默认0.02
F_threshold: 米粒破碎阈值力，默认5.0
```

### 7.3 有效作用力
考虑间隙影响的有效作用力计算：
```
gapFactor = max(0.1, 1.0 - (gap - 0.2) / 1.8)
有效作用力 = baseForce × gapFactor
```

### 7.4 粒子系统
系统模拟四种粒子类型：
- **稻谷 (RICE)**: 金黄色椭圆形，初始状态
- **糙米 (BROWN_RICE)**: 米白色椭圆形，成功脱壳
- **碎米 (BROKEN_RICE)**: 米白色小颗粒，脱壳时破碎
- **谷壳 (HUSK)**: 浅绿色弯月形，剥离出的稻壳

### 7.5 实时计算流程
1. 每帧更新所有粒子的位置和速度
2. 检测粒子是否处于砻盘间隙内
3. 对间隙内的粒子累计接触时间
4. 根据当前参数计算每粒稻谷的脱壳概率
5. 脱壳成功的稻谷进一步计算碎米概率
6. 剥离出的谷壳作为新粒子添加到系统
7. 累计统计总脱壳率、碎米率和处理量

## API 文档

### 基础 URL
```
http://localhost:3001/api
```

### 工艺参数 API

#### 获取所有工艺参数
```http
GET /api/parameters
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "gap": 0.8,
      "rotationSpeed": 400,
      "hullingRate": 92.5,
      "brokenRate": 3.2,
      "throughput": 120.5,
      "name": "标准工艺",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### 获取单条工艺参数
```http
GET /api/parameters/:id
```

#### 保存工艺参数
```http
POST /api/parameters
Content-Type: application/json

{
  "gap": 0.8,
  "rotationSpeed": 400,
  "hullingRate": 92.5,
  "brokenRate": 3.2,
  "throughput": 120.5,
  "name": "标准工艺"
}
```

#### 删除工艺参数
```http
DELETE /api/parameters/:id
```

### 米样快照 API

#### 获取所有快照
```http
GET /api/snapshots
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "imageData": "data:image/png;base64,iVBORw0KG...",
      "parameterId": "1",
      "hullingRate": 92.5,
      "brokenRate": 3.2,
      "note": "运行5分钟后的米样",
      "createdAt": "2024-01-15T10:35:00.000Z"
    }
  ]
}
```

#### 获取单张快照
```http
GET /api/snapshots/:id
```

#### 保存快照
```http
POST /api/snapshots
Content-Type: application/json

{
  "imageData": "data:image/png;base64,iVBORw0KG...",
  "parameterId": "1",
  "hullingRate": 92.5,
  "brokenRate": 3.2,
  "note": "运行5分钟后的米样"
}
```

#### 删除快照
```http
DELETE /api/snapshots/:id
```

### 健康检查
```http
GET /api/health
```

**响应**:
```json
{
  "success": true,
  "message": "ok"
}
```

### 错误响应格式
所有错误响应统一格式：
```json
{
  "success": false,
  "error": "错误信息描述"
}
```

## 开发说明

### 目录别名配置
- `@/*` -> `src/*`
- `@shared/*` -> `shared/*`

### 代理配置
开发环境下，前端请求 `/api` 路径会自动代理到后端服务器 `http://localhost:3001`。

### 数据库
使用 SQLite 数据库，数据文件存储在 `api/data/` 目录下。首次启动时会自动初始化数据库并创建默认工艺预设。
