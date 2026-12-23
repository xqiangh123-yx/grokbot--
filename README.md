# 酷词炼金屋 2.0（Kuci Alchemy House）

面向 8 岁二年级孩子与家长的本地成长 App。2.0 将界面升级为奶油暖木立体炼金工坊，使用 100% 定制矢量角色与图标，继续保留 41 条离线语音、本地进度与 iOS 打包能力。免费、无广告、无内购、无账号、无第三方追踪。

## 本地启动

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:4173`。建议用手机竖屏或开发者工具 390×844 预览。

生产构建与测试：

```bash
npm run test:unit
npm run build
npm run preview
npm run test:e2e
```

## iOS 打包

```bash
npm run build
npx cap add ios    # 仅首次
npx cap sync ios
npx cap open ios
```

详细步骤见 `app-store/SUBMISSION_GUIDE.md`。云端编译见 `.github/workflows/ios-build.yml`。`ios-template/` 与 `app-store/` 提审资料保持可用。

## 五大空间
1. S1 一屋即首页：暖光工坊、冒泡坩埚、三大空间入口，家长舱收于右上角
2. S2 酷词炼金炉：选原矿、敲碎、投试剂、朗读并收入词库
3. S3 专注矿洞：15 秒微节拍开采，保留 5/10/15 分钟与 10 秒体验
4. S4 酷词小剧场：三格漫画、读心放大镜、亲手用酷词替换冲动反应
5. S5 元素荣誉架：神兽翻卡科普、只奖不罚意志力挑战；家长护航舱经二年级乘法门控隔离

家长空间含门控、记词本、语音引擎、7 日情绪转化周报、睡前下坡道。旧版 `kuci_v1_stats` 与 `kuci_3d_v2_mappings` 进度可平滑读取。
