# Tomato Timer

Windows 桌面番茄钟，基于 Tauri 2.x + Vanilla JS。

## 开发

```bash
# 安装依赖
npm install

# 运行开发模式（自动打开桌面窗口）
npm run tauri dev

# 运行单元测试
npm test

# 构建发布版 .msi
npm run tauri build
```

## 系统要求

- Windows 10 1809+ / Windows 11
- Rust 工具链（[rustup.rs](https://rustup.rs/)）
- Node.js 18+
- WebView2 Runtime（Windows 11 默认安装）

## 功能

- 倒计时圆环（SVG，60fps 平滑动画）
- 开始 / 暂停 / 重置
- 自定义时长（1-180 分钟）
- 窗口置顶（一键切换）
- 倒计时归零：提示音 + 强制弹窗（必须手动关闭）
- 键盘快捷键：空格 = 开始/暂停，R = 重置，T = 切换置顶
