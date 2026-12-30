# SQL 基础文档

一个用 React、TypeScript、Vite 和 Tailwind CSS 构建的 SQL 基础学习页面，通过动画和示例讲解常见 SQL 语法

## 环境要求

- Node.js 20 或更高版本
- pnpm 12 或更高版本

## 安装依赖

```bash
pnpm install
```

首次安装时，pnpm 需要允许 `esbuild` 执行安装脚本。可运行：

```bash
pnpm approve-builds --all
```

## 本地开发

```bash
pnpm dev
```

启动后打开终端显示的本地地址

## 构建

```bash
pnpm build
```

构建产物位于 `dist/`，项目启用了 `vite-plugin-singlefile`，会将资源内联到生成的 HTML 中

## 预览构建结果

```bash
pnpm preview
```

## 项目结构

```text
src/
├─ components/  页面组件
├─ data/        示例数据
├─ demos/       SQL 动画示例
├─ lib/         路由、导航和工具逻辑
├─ pages/       文档页面
├─ utils/       通用工具
├─ App.tsx      应用入口组件
└─ main.tsx     React 挂载入口
```

## 可用命令

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建生产版本 |
| `pnpm preview` | 预览生产构建 |

## 许可证

本项目采用 GNU Affero 通用公共许可证第三版，许可证文本见 [LICENSE](LICENSE)

版权所有 © 2026 清木殇
