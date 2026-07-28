# 曾国藩读书录

从一个人的自我改造，看见我们如何面对自己的问题。

这是一个面向现代读者的学习、阅读与思考网站。网站以曾国藩一生中的关键转折为线索，将历史人物经历整理为人生课题、成长里程碑和章节导读，帮助读者从现实问题出发进行阅读和思考。

## 在线访问

[打开曾国藩读书录](https://yunhongfeng-tracy.github.io/zengguofan-site/)

GitHub Pages 使用哈希路由，页面地址示例：

```text
https://yunhongfeng-tracy.github.io/zengguofan-site/#/topics
https://yunhongfeng-tracy.github.io/zengguofan-site/#/map
```

## 主要内容

- 人生课题专题：围绕能力、改变、失败、关系、权力、声誉与局限等现实问题组织内容。
- 人生成长地图：展示 1811 至 1872 年间的外部处境、重要转折和自我调整过程。
- 成长里程碑：以 11 个关键节点梳理处境、心态、自我发现与调整方式。
- 章节导读：按四卷 17 章整理阅读入口。
- 阅读工具：支持全文搜索、收藏、阅读进度、字号调整和明暗主题。

网站的收藏、阅读进度和主题设置保存在浏览器 `localStorage` 中，不需要账号，也不会上传到服务器。

## 内容依据与边界

主要内容依据张宏杰《曾国藩传》整理：

```text
书名：曾国藩传
作者：张宏杰
出版社：民主与建设出版社
版本：2019年01月第1版
ISBN：978-7-5139-2109-1
```

- 原书短摘录标注对应章节和页码。
- 事实概括不虚构日期、对话或心理活动。
- 编辑解读、延伸思考和实践建议与原书内容分层展示。
- 本站用于学习和研究，不是原书或完整电子书的替代品。

## 技术栈

- React 19
- TypeScript
- Vite 7
- Tailwind CSS 3
- React Router
- Framer Motion
- GSAP
- Lenis
- Lucide React

项目是纯静态前端应用，没有后端服务、数据库或运行时接口。

## 本地运行

建议使用 Node.js 20。

```bash
npm install
npm run dev
```

开发服务器默认地址：

```text
http://localhost:3000/
```

## 生产构建

```bash
npm run build
```

构建结果生成在：

```text
dist/
```

本地预览生产版本：

```bash
npm run preview
```

## 页面路由

| 路由 | 页面 |
|---|---|
| `/` | 首页 |
| `/topics` | 人生课题列表 |
| `/topics/:slug` | 课题详情 |
| `/map` | 人生成长地图 |
| `/milestones/:slug` | 里程碑详情 |
| `/chapters` | 章节导读 |
| `/about` | 来源与内容说明 |

线上版本使用 `HashRouter`，实际地址会包含 `#/`。

## 项目目录

```text
src/
├── components/     共享组件和页面组件
├── data/           里程碑、课题和章节数据
├── hooks/          主题、收藏、进度和滚动逻辑
├── lib/            通用工具
├── pages/          路由页面
├── App.tsx         页面路由
└── main.tsx        应用入口

public/              静态 SVG 资源
docs/                内容数据、映射和验证文档
```

## GitHub Pages 发布

当前网站从仓库的 `gh-pages` 分支发布：

```text
main       源代码
gh-pages   dist 构建结果
```

更新网站时需要重新构建，并将新的 `dist/` 内容发布到 `gh-pages` 分支。

## 许可说明

源代码与网站内容的使用范围应分别判断。引用、转载或二次发布网站内容前，请同时遵守原书版权要求和相关法律规定。
