# 计算机组成原理 · 期末全考点复习站（RISC-V 版）

面向 2026 秋《计算机组成原理（RISC-V 版）》的期末复习 Web 应用，包含章节精讲、必背公式速查、历年真题与精选自测题库（62 题逐题作答模式）、交互计算实验室（IEEE 754 / Cache LRU / CPU 性能）、课件 PPT 阅读器与错题本。

## 本地运行

需要 Node.js 18+（零外部 npm 依赖）：

```bash
node server/server.js
```

启动后浏览器访问 `http://127.0.0.1:3000`。

## 目录结构

```text
├── index.html          # 主入口页面（桌面顶栏 + 移动端底部导航）
├── css/                # 核心布局与组件样式
├── js/
│   ├── app.js          # 路由、导航与全局搜索
│   ├── home_view.js    # 首页（含五级流水线动态 SVG）与章节精讲
│   ├── bank.js         # 统一题库索引（历年真题 + 考前精选）
│   ├── past_exams.js   # 题库筛选列表与逐题作答界面
│   ├── wrongbook.js    # 错题本与收藏夹
│   ├── slides_viewer.js# PPT 弹窗阅读器与全屏图片灯箱
│   ├── tools.js        # IEEE 754 / Cache / CPU 性能交互实验室
│   ├── state.js        # 本地持久化、同步码与合并逻辑
│   ├── sync_modal.js   # 云端账号 + 离线同步码 + JSON 备份弹窗
│   └── data/           # 第 1~6 章内容、公式与题库数据
├── server/server.js    # 零依赖 Node 后端（账号认证与进度同步）
├── Dockerfile
├── docker-compose.yml
└── deploy/nginx.conf
```

## 协作者拉取、修改与推送流程

```bash
# 1. 首次克隆仓库
git clone https://github.com/S1lly-Bean/co-review-site.git
cd co-review-site

# 2. 修改前先拉取最新代码
git pull origin main

# 3. 本地修改并自测（node server/server.js）后提交推送
git add .
git commit -m "说明本次修改内容"
git push origin main
```
