# 单行字数调节（ST Line Columns）

独立的 SillyTavern 扩展，默认目标每行 16 个全宽汉字，范围 10–25 字。支持移动端自适应，按每条消息实际正文区域的 CSS 宽度调整字体，而非假设手机物理分辨率。正常标点避头尾规则、英文、数字及表情会造成实际行长变化，不会强行每 16 字插入换行。

## 使用
打开酒馆的扩展（积木）→ 单行字数调节 → 滑动字数条。即时生效，设置保存在当前浏览器。本扩展独立于酒馆助手。关闭开关即可恢复原字体，默认仅移动设备或窄屏生效，取消“仅移动端生效”也可用于桌面。

- 仅调整原生聊天正文顶层段落和引用段落。不修改原始聊天、AI 输出、角色卡、输入框、独立状态栏、图片或代码块。
- 原生 CSS 容器宽度单位；旧 WebView 尝试使用 ResizeObserver 降级。
- 支持官方 SillyTavern 1.12.x 的扩展结构；TauriTavern 等使用相同 DOM 的版本预期兼容，需真机测试。

## 安装
将此仓库的根目录 Git URL 粘贴到酒馆扩展 → 安装扩展。安装后刷新网页。
离线安装：将整个 ST-Line-Columns 文件夹解压到 SillyTavern/data/default-user/extensions/（其他用户替换 default-user 为自身用户目录）。也可放在全局第三方扩展目录 public/scripts/extensions/third-party/。刷新网页，检查管理扩展列表。

ZeroTermux 默认路径示例（ZIP 放在手机 Download）：
```bash
mkdir -p "$HOME/SillyTavern/data/default-user/extensions"
unzip -o /sdcard/Download/ST-Line-Columns-v1.0.0.zip -d "$HOME/SillyTavern/data/default-user/extensions"
```
如无需该扩展，请在酒馆扩展管理中停用或卸载并刷新页面；不需要清理聊天数据。

## 验证
JS 语法及设置逻辑测试已通过，官方 1.12.0/1.12.14 扩展容器和正文选择器已核对。提供额外浏览器排版测试 tests/browser.cjs（依赖 Playwright 及 Chromium）。当前环境无可运行浏览器二进制，未完成该排版测试，也未在真机上实测。
