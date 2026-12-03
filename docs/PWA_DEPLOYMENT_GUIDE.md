# PWA 配置指南 - Chrome 可下载执行

您的应用已成功配置为 Progressive Web App (PWA)，可以在 Chrome 中安装并离线使用。

## ✨ PWA 功能特性

- **可安装**: 用户可以在 Chrome 中将应用安装到主屏幕或桌面
- **离线支持**: 通过 Service Worker 缓存核心功能，支持离线访问
- **后台同步**: 网络恢复时自动同步数据
- **快速加载**: 缓存静态资源，改善应用启动速度
- **应用体验**: 全屏应用模式，像原生应用一样运行

## 🚀 部署步骤

### 1. 构建应用

```bash
npm run build
```

生成的 `dist/` 文件夹包含所有构建产物，包括:
- 所有 JavaScript/CSS 文件
- `manifest.json` - PWA 配置
- `service-worker.js` - 离线支持

### 2. 配置服务器

确保服务器正确处理以下文件：

**manifest.json**
```
Content-Type: application/manifest+json
Cache-Control: max-age=3600
```

**service-worker.js**
```
Content-Type: application/javascript
Cache-Control: no-cache, no-store, must-revalidate
Service-Worker-Allowed: /
```

**index.html**
```
Content-Type: text/html; charset=utf-8
Cache-Control: no-cache, no-store, must-revalidate
```

### 3. 部署到生产环境

对于 Vercel（推荐）：

```bash
# vercel.json 已配置，直接部署
vercel deploy
```

对于其他平台（Heroku, Railway 等）：

```bash
npm run build
# 服务器应该从 dist/ 目录提供文件
# 并设置正确的 HTTP 头部
```

## 📱 用户安装流程

### Chrome Desktop / Chrome Android

1. **访问应用**: 打开应用 URL
2. **安装提示**: Chrome 地址栏右侧会出现"安装应用"图标
3. **点击安装**: 用户点击后会弹出安装确认
4. **完成**: 应用被安装到应用菜单或主屏幕

### Safari (iPhone/iPad)

1. **访问应用**: 打开应用 URL
2. **分享菜单**: 点击Safari的分享按钮
3. **添加到主屏幕**: 选择"添加到主屏幕"
4. **完成**: 应用被添加到主屏幕

### 安装条件

PWA 安装需要满足以下条件：

- ✅ HTTPS 协议（本地开发支持 localhost）
- ✅ 有效的 manifest.json
- ✅ Service Worker 已注册
- ✅ 至少 192x192 像素的图标
- ✅ 合理的应用名称和描述

## ⚙️ 文件配置说明

### `public/manifest.json`

定义应用元数据：
- `name`: 完整应用名称
- `short_name`: 短名称（桌面图标等）
- `icons`: 应用图标（多个尺寸）
- `theme_color`: 主题颜色
- `background_color`: 加载屏幕背景色
- `display`: 显示模式（standalone = 全屏应用）
- `start_url`: 应用启动URL
- `scope`: 应用作用域

### `public/service-worker.js`

处理离线缓存和请求拦截：
- **静态资源**: 缓存优先策略（js/css/图片）
- **API 请求**: 网络优先，缓存后备
- **HTML 页面**: 网络优先，缓存后备

缓存策略：
```
CACHE_NAME = 'forecast-system-v1'      // 静态资源缓存
API_CACHE_NAME = 'forecast-api-v1'     // API 响应缓存
```

### `src/service-worker-register.js`

Service Worker 注册和管理：
- 注册 Service Worker
- 检测更新可用性
- 提供安装提示 API
- 检查 PWA 运行模式

### `src/main.jsx`

应用入口点：
- 导入并调用 `registerServiceWorker()`
- 自动注册 Service Worker

## 🔄 更新管理

### 应用版本更新

修改 `service-worker.js` 中的版本号：

```javascript
const CACHE_NAME = 'forecast-system-v2';  // 更新版本
const API_CACHE_NAME = 'forecast-api-v2';
```

Service Worker 会自动：
1. 检测到新版本
2. 在后台下载新资源
3. 提示用户有更新可用
4. 用户重新加载后应用新版本

### 监听更新事件

在应用中监听更新：

```javascript
window.addEventListener('sw-update-available', () => {
  // 显示"有新版本"提示
  // 提示用户刷新应用
});
```

## 🔌 API 同步

当用户离线时：

1. **GET 请求**: 返回缓存的数据（如果存在）
2. **POST/PUT 请求**: 返回错误（{"error": "offline"}）
3. **恢复在线**: Service Worker 重新尝试网络请求

## 🎨 自定义应用图标

编辑 `public/manifest.json` 中的 icons：

```json
{
  "src": "icons/icon-192x192.png",
  "sizes": "192x192",
  "type": "image/png"
}
```

推荐图标大小：
- 192x192 (最小)
- 256x256
- 384x384
- 512x512 (最大)

## 📊 测试 PWA

### Chrome DevTools

1. 打开 DevTools (F12)
2. 前往 **Application** 标签
3. 检查 **Manifest** - 验证 manifest.json
4. 检查 **Service Workers** - 验证 Service Worker 状态
5. 检查 **Storage/Cache** - 查看缓存内容

### 测试离线功能

1. 打开 **Network** 标签
2. 勾选 **Offline** 复选框
3. 页面应该继续工作（使用缓存）
4. 取消勾选恢复在线

### 生成灯塔报告

1. 打开 DevTools 的 **Lighthouse** 标签
2. 运行 PWA 审计
3. 查看分数和改进建议

## 🚨 常见问题

### Service Worker 未注册

**检查清单**:
- ✅ 应用使用 HTTPS（或 localhost）
- ✅ `service-worker.js` 在 `public/` 目录
- ✅ 浏览器支持 Service Worker
- ✅ 检查浏览器控制台错误信息

### 应用无法离线使用

**检查清单**:
- ✅ Service Worker 已安装（DevTools > Application）
- ✅ 检查缓存策略（可能 API 未缓存）
- ✅ 清除浏览器缓存重试
- ✅ 检查 manifest.json 是否有效

### 更新后仍显示旧版本

**解决方案**:
1. 清除浏览器缓存
2. 在 DevTools 中注销旧 Service Worker
3. 强制刷新应用 (Ctrl+Shift+R)
4. 等待新 Service Worker 安装

## 📈 性能优化

### 缓存策略优化

**对于重型API请求**:
```javascript
// 在 service-worker.js 中调整缓存名称
const LARGE_API_CACHE = 'forecast-large-data-v1';
```

**清理旧缓存**:
```javascript
// Service Worker 会自动清理不在列表中的缓存
cacheNames.map((cacheName) => {
  if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) {
    caches.delete(cacheName);
  }
});
```

### 压缩静态资源

确保服务器开启 gzip 压缩：

```bash
# 检查响应头
curl -I https://your-app.com/index.html
# 应该看到: Content-Encoding: gzip
```

## 🔐 安全考虑

- Service Worker 只在 HTTPS 上运行（除了 localhost）
- 敏感数据不应存储在本地缓存
- API 请求包含认证令牌，缓存时排除敏感数据
- 定期更新依赖以修复安全问题

## 📚 参考资源

- [PWA 官方文档](https://web.dev/progressive-web-apps/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Chrome 开发者指南](https://developer.chrome.com/docs/web-platform/pwas/)

---

**下一步**: 测试应用的 PWA 功能，确保离线工作正常，然后部署到生产环境。
