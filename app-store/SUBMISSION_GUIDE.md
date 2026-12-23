# 酷词炼金屋上架指南（给第一次做 App 的家长）

这份说明按「从零到 TestFlight / App Store」的顺序写。你不需要先会写代码。

## 0. 你需要准备什么
1. 一台 Mac（或使用 GitHub Actions 的 macOS 机器做编译）。
2. 一台 iPhone，用来真机试玩。
3. Apple ID，并注册 [Apple Developer Program](https://developer.apple.com/programs/)（个人开发者即可）。
4. 本仓库代码。

> 说明：在 Windows/Linux 上可以开发和预览网页版；**真正打出 iOS 安装包必须用 macOS + Xcode**。

## 1. 注册 Apple Developer
1. 打开 https://developer.apple.com/programs/enroll/
2. 用 Apple ID 登录，按提示完成身份验证并支付年费。
3. 等待审核通过（有时当天，有时数日）。

## 2. 在自己电脑预览网页版
```bash
npm install
npm run dev
```
浏览器打开提示的地址。手机和电脑连同一 Wi-Fi 时，也可用电脑局域网 IP 访问。

正式检查：
```bash
npm run build
npm run preview
```

## 3. 用 Mac + Xcode 打 iOS 包
1. 安装 Xcode（Mac App Store）。
2. 打开终端，进入本项目目录：
```bash
npm install
npm run build
npx cap add ios    # 仅第一次需要
npx cap sync ios
```
3. 把图标和权限说明拷进去（仓库已准备好模板）：
```bash
cp ios-template/App/App/Info.plist ios/App/App/Info.plist
cp ios-template/App/App/Assets.xcassets/AppIcon.appiconset/* ios/App/App/Assets.xcassets/AppIcon.appiconset/
```
4. 打开工程：
```bash
npx cap open ios
```
5. 在 Xcode 里：
   - 选中 App target → Signing & Capabilities
   - Team 选你的开发者账号
   - Bundle Identifier 保持 `com.kuci.alchemyhouse`，若被占用就改成你自己的唯一 ID
6. 用数据线连上 iPhone，选中你的手机，点 Run。第一次需要在手机上信任开发者。

## 4. 用 GitHub Actions 云端编译
1. 把本仓库推到 GitHub。
2. 打开仓库 → Actions → `iOS Build` → Run workflow。
3. 完成后下载 `kuci-ios-simulator` 产物。这是模拟器包，用来确认能编译通过。
4. 上传 TestFlight 仍需在 Mac 上用你的证书签名，或在 Xcode 里 Archive。

## 5. 上传 TestFlight
1. Xcode 菜单 Product → Archive。
2. Archive 完成后打开 Organizer → Distribute App → App Store Connect → Upload。
3. 登录 [App Store Connect](https://appstoreconnect.apple.com/) → 我的 App → 新建 App。
   - 平台：iOS
   - 名称：酷词炼金屋
   - 主要语言：简体中文
   - Bundle ID：与 Xcode 一致
   - SKU：自拟，如 `kuci-alchemy-1`
4. 等待构建处理完成后，到 TestFlight 添加内部测试员（你自己的 Apple ID）。
5. 手机安装 TestFlight，接受邀请，真机把四个模块和家长门控都玩一遍。

## 6. 填写商店页并提审
把 `app-store/metadata_zh-Hans.md` 里的名称、副标题、描述、关键词、审核备注复制进去。

还需要：
- 1024 图标：`app-store/AppIcon-1024.png`
- 隐私政策 URL：把 `app-store/privacy-policy.html` 放到可公开访问的网页（GitHub Pages 即可），填到 App Store Connect
- iPhone 截图：建议 6.7 寸与 6.1 寸竖屏各一组，覆盖首页、炼金屋、矿井、剧场、基地、家长周报
- 年龄分级问卷：按 metadata 建议勾选，目标 4+
- 类别：Kids，年龄段 6–8

## 7. Kids Category（Guideline 1.3）自检清单
- [ ] 无第三方广告、无第三方统计、无追踪 SDK
- [ ] 无内购；如以后要加，必须放在家长门控之后
- [ ] 家长空间、外部链接、在线语音配置前有成年人门控
- [ ] 麦克风用途在 Info.plist 用中文写清楚，且首次使用前有说明
- [ ] 隐私政策可公开访问，声明本地存储、零追踪、麦克风用途
- [ ] 不要求儿童注册账号或提交个人身份信息
- [ ] 不引导儿童离开 App 去社交网络或浏览器
- [ ] 无“再来一局”诱导、无随机宝箱、无断签清零惩罚
- [ ] 审核备注写明演示路径和无需测试账号

## 8. 常见问题
- **Xcode 报签名错误**：检查 Team、Bundle ID、以及 Apple Developer 是否已同意最新协议。
- **真机没有声音**：先点一下屏幕解锁音频；检查侧边静音键。
- **麦克风被拒**：这是允许的。炼金屋可用按住大按钮充能。
- **家长进不去**：乘法题看清两个两位数；或长按金色按钮满 3 秒。
