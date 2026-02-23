# 豆豆新星防御 (Bean Nova Defense)

一个基于 React + Vite + Tailwind CSS 开发的经典导弹指令风格塔防游戏。

## 部署到 Vercel 指南

1. **上传到 GitHub**:
   - 在 GitHub 上创建一个新的仓库。
   - 将此代码推送到该仓库。

2. **连接到 Vercel**:
   - 登录 [Vercel](https://vercel.com/)。
   - 点击 "Add New" -> "Project"。
   - 导入你的 GitHub 仓库。

3. **配置环境变量**:
   - 在 Vercel 的项目设置中，找到 "Environment Variables"。
   - 添加 `GEMINI_API_KEY`（如果你在游戏中使用了 Gemini AI 功能）。
   - 如果没有使用 AI 功能，可以忽略此步骤。

4. **部署**:
   - 点击 "Deploy"。Vercel 会自动识别 Vite 配置并进行构建。

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 游戏玩法
- 点击屏幕发射拦截导弹。
- 保护底部的城市和炮台不被上方落下的火箭摧毁。
- 获得 1000 分即可获胜！
