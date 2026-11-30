# 24005240119-吕墨涵

- 学号：24005240119
- 姓名：吕墨涵
- 项目名称：24005240119-吕墨涵
- 项目类别：自选

## 项目简介

基于 vibe coding 的全栈项目：前端原生 HTML/CSS/JavaScript（无任何第三方库、框架与 CDN），
后端 Node.js + Express（RESTful + MVC 风格，接口统一以 `/api/` 为前缀，端口固定 9119），
数据库 MySQL。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript + Canvas 背景动画 |
| 后端 | Node.js + Express（RESTful + MVC） |
| 数据库 | MySQL |

## 目录结构

```
24005240119-吕墨涵/
├── AGENTS.md                 # 项目开发规则
├── readme.md                 # 项目说明
├── lvmohan_prompt.md         # 提示词记录
├── start.bat                 # 一键启动后台服务
├── frontend/                 # 前端（express.static 托管）
│   ├── index.html            # 首页（导航）
│   ├── database.html         # 数据库连接测试
│   ├── css/
│   ├── js/
│   ├── fonts/
│   └── images/
└── backend/                  # 后端
    ├── app.js                # 服务入口（端口 9119）
    ├── config/               # 数据库配置
    ├── controllers/          # 控制器
    ├── routes/               # 路由
    ├── .env                  # 数据库凭据（不提交）
    ├── lvmohan_interface.md  # 接口记录
    └── lvmohan_database.md   # 数据库 SQL 记录
```

## 启动方式

1. 安装后端依赖：`cd backend` 后执行 `cnpm i`（失败可用 `npm i`）
2. 双击根目录 `start.bat`，或执行 `cd backend` + `node app.js`
3. 浏览器访问：<http://localhost:9119>
