# 曾国藩读书录 — 项目运行与构建说明

> 从一个人的自我改造，看见我们如何面对自己的问题。
> 依据：张宏杰《曾国藩传》（民主与建设出版社，2019年1月第1版，ISBN 978-7-5139-2109-1）。

## 项目简介

面向现代读者的学习、阅读与思考网站。两条主线双向关联：

1. **人生课题专题（10 个）**：从现代读者的现实问题出发（`/topics`、`/topics/:slug`）。
2. **时间与成长里程碑（11 个）**：外部处境、心态、自我发现与调整方式（`/map`、`/milestones/:slug`）。

核心可视化「人生地形图」：桌面端横向人生曲线（外部处境曲线 + 11 里程碑节点 + 三条语义状态带），移动端纵向「人生山路」（独立布局）。M06「大悔大悟」为全站中轴。

## 技术栈

- Node.js 20 · Vite 7 · React 19 · TypeScript · Tailwind CSS v3.4 · react-router v6（BrowserRouter）
- Framer Motion / GSAP（ScrollTrigger）/ Lenis / lucide-react / shadcn/ui
- 内容数据与组件分离：全部内容在 `src/data/`（11 里程碑、10 专题、17 章，ID 双向关联）
- 收藏 / 阅读进度 / 主题：localStorage（键前缀 `zgf:`），无账号系统、无运行时外部接口

## 本地运行

```bash
npm install        # 安装依赖（Node 20）
npm run dev        # 开发服务器，默认 http://localhost:5173
```

## 生产构建

```bash
npm run build      # 产出 dist/
npm run preview    # 本地预览生产构建，默认 http://localhost:4173
```

## 目录结构

```
src/
├── data/            # 内容模型（types/milestones/topics/chapters/index）
├── pages/           # 7 个路由页面
├── components/      # 共享组件 + map/topics/content/home 页面级组件
├── hooks/           # useTheme / useFavorites / useReadProgress / useLenis
└── lib/             # toast、分类色等工具
public/              # 手绘 SVG 资产（印章、纸纹、卷标记等，无外部图片）
```

## 路由

| 路由 | 页面 |
|---|---|
| `/` | 首页（双入口主叙事） |
| `/topics` | 课题列表（筛选/搜索/收藏） |
| `/topics/:slug` | 专题详情（案例链/边界/建议/来源） |
| `/map` | 人生地图（地形图，支持 `?m=m06`、`?topic=t04` 直达高亮） |
| `/milestones/:slug` | 里程碑详情（14 段模板 + 前后对照） |
| `/chapters` | 四卷 17 章导读 |
| `/about` | 来源、内容分层、版权与边界声明 |

## 内容边界

- 原书短摘录逐字摘自原书并标注章节与 PDF 页码；
- 事实概括不虚构日期、对话与心理活动；
- 「编辑解读」「延伸思考」「实践建议」为编辑层内容，与原书内容分层渲染；
- 本站是学习性解读，不是完整电子书的替代品。
