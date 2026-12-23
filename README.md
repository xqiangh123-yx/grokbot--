# 酷词炼金屋 1.0（Kuci Alchemy House）

面向 8 岁二年级孩子与家长的本地成长 App：全屏 3D 体素世界 + 漫画炸裂反馈。1.0 免费、无广告、无内购、无账号、无第三方追踪。

## 本地启动

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:4173`。建议用手机竖屏或开发者工具 390×844 预览。

生产构建：

```bash
npm run build
npm run preview
```

## iOS 打包

```bash
npm run build
npx cap add ios    # 仅首次
npx cap sync ios
npx cap open ios
```

详细步骤见 `app-store/SUBMISSION_GUIDE.md`。云端编译见 `.github/workflows/ios-build.yml`。

## 四大模块
1. 酷词炼金屋：词怪弱点暴击、化学克制、二年级超频阀、冲动拦截、大喊充能
2. 专注力能量矿井：5/10/15 分钟与 10 秒演示
3. 读心漫画小剧场：6 个二年级生活故事
4. 意志力挑战塔与 3D 方块基地

家长空间含门控、记词本、语音引擎、7 日周报、睡前下坡道。
