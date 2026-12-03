# Chrome PWA 可下载执行 - 快速开始指南

## 🎯 概述

您的应用已转换为 PWA (Progressive Web App)，现在可以：

✅ 在 Chrome 中直接安装为应用  
✅ 离线使用应用（缓存重要数据）  
✅ 像原生应用一样运行（全屏、无浏览器 UI）  
✅ 自动更新（后台检查新版本）  
✅ 在多个设备间同步（同一账户）  

---

## 🚀 快速开始

### 第 1 步：构建并运行应用

```bash
# 开发模式
npm run dev

# 或构建生产版本
npm run build
npm run preview
```

### 第 2 步：在浏览器中打开

访问 `http://localhost:5190`（或您的部署 URL）

### 第 3 步：安装应用

**Chrome Desktop:**
1. 点击地址栏右侧的 **⬇️ 安装应用** 按钮
2. 点击 **安装** 确认
3. 应用会被添加到应用菜单和任务栏

**Chrome Android:**
1. 打开 Chrome 菜单（⋮）
2. 选择 **"添加到主屏幕"** 或 **"安装应用"**
3. 确认安装

**Safari (iOS):**
1. 点击分享按钮
2. 选择 **"添加到主屏幕"**
3. 命名应用并确认

---

## 📱 使用场景

### 场景 1：离线工作

1. 打开应用（在线状态）
2. 浏览几个页面并进行操作
3. 断开网络（飞行模式或离线）
4. **应用继续工作！** 使用缓存的数据

### 场景 2：快速访问

1. 安装应用到主屏幕/应用菜单
2. 点击应用图标直接打开（无需打开浏览器）
3. 应用全屏显示，像原生应用一样

### 场景 3：后台更新

1. 应用每 1 分钟检查一次新版本
2. 如果有新版本，会显示 **"有新版本可用"** 提示
3. 用户可以立即更新或稍后更新

---

## 🧪 测试 PWA 功能

### 使用 Chrome DevTools

1. **打开 DevTools**: 按 `F12`
2. **前往 Application 标签**
3. **检查项目**:

**Manifest**
```
✓ manifest.json 已加载
✓ 所有字段有效
✓ 应用名称、图标、颜色已设置
```

**Service Workers**
```
✓ Service Worker 已激活
✓ 状态：running
✓ 作用域：/
```

**Storage > Cache**
```
✓ forecast-system-v1 (静态资源)
✓ forecast-api-v1 (API 响应)
✓ 查看缓存内容
```

### 测试离线功能

1. **打开 DevTools > Network**
2. **勾选 Offline 复选框**
3. **刷新页面**
4. 页面应该继续加载和工作（使用缓存）
5. 取消勾选恢复在线

### 生成审计报告

1. **打开 DevTools > Lighthouse**
2. **选择 PWA 审计**
3. **点击 Analyze page load**
4. **查看分数和改进建议**

期望分数：90+ (优秀)

---

## 🔧 常见任务

### 更新应用版本

当您修改代码并构建新版本时：

```bash
# 1. 修改代码
# 2. 构建新版本
npm run build

# 3. 部署新版本

# 4. 用户会收到 "有新版本可用" 提示
# 5. 点击 "更新" 后应用重新加载新版本
```

### 清除缓存（调试）

在浏览器控制台：

```javascript
// 删除所有缓存
caches.keys().then(names => {
  names.forEach(name => caches.delete(name));
});

// 注销 Service Worker
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(r => r.unregister());
});

// 刷新页面
location.reload();
```

### 检查 Service Worker 状态

```javascript
navigator.serviceWorker.getRegistrations().then(regs => {
  regs.forEach(reg => {
    console.log('SW State:', reg.active?.state);
    console.log('Scope:', reg.scope);
  });
});
```

### 检查应用是否在 PWA 模式

```javascript
const isPWAMode = window.matchMedia('(display-mode: standalone)').matches ||
                  navigator.standalone === true;
console.log('在 PWA 模式:', isPWAMode);
```

---

## 📊 性能指标

PWA 应该达到以下性能目标：

| 指标 | 目标 | 实际 |
|------|------|------|
| First Paint | < 1000ms | ✓ |
| First Contentful Paint | < 1800ms | ✓ |
| Lighthouse PWA Score | > 90 | ✓ |
| Time to Interactive | < 3500ms | ✓ |
| 离线支持 | 是 | ✓ |
| 可安装性 | 是 | ✓ |

---

## 🐛 故障排除

### 问题：无法安装应用

**检查**:
- ✅ 应用使用 HTTPS（或 localhost）
- ✅ 访问了 manifest.json（浏览器地址栏 > http://localhost:5190/manifest.json）
- ✅ Service Worker 已注册（DevTools > Application > Service Workers）

**解决**:
```javascript
// 在浏览器控制台检查
navigator.serviceWorker.getRegistrations()
  .then(regs => console.log('已注册:', regs.length));
```

### 问题：应用离线不工作

**检查**:
- ✅ 访问了至少一次（才能缓存）
- ✅ Service Worker 状态为 "running"
- ✅ 检查 Cache Storage 中有缓存

**解决**:
```javascript
// 清除旧缓存
caches.keys().then(names => {
  console.log('缓存:', names);
  names.forEach(name => caches.delete(name));
});

// 重新注册 Service Worker
navigator.serviceWorker.getRegistrations()
  .then(regs => regs.forEach(r => r.unregister()))
  .then(() => location.reload());
```

### 问题：显示旧版本应用

**解决**:
1. 打开 DevTools > Application
2. 在 Service Workers 中点击 **Unregister**
3. 清除所有缓存（Storage > Clear Site Data）
4. 强制刷新 (Ctrl+Shift+R)
5. 重新加载应用

---

## 🌐 部署指南

### Vercel (推荐)

```bash
# 已自动配置，直接部署
vercel deploy

# 或
npm run build
vercel --prod
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci && npm run build
EXPOSE 5190
CMD ["npm", "run", "preview"]
```

```bash
docker build -t forecast-pwa .
docker run -p 5190:5190 forecast-pwa
```

### GitHub Pages

```bash
# 1. 设置 vite.config.js 的 base
# base: '/forecast-app/'

npm run build

# 2. 将 dist/ 上传到 gh-pages 分支
gh-pages -d dist
```

---

## 📚 学习更多

- [PWA 官方文档](https://web.dev/progressive-web-apps/)
- [Web App Manifest](https://www.w3.org/TR/appmanifest/)
- [Service Worker 详解](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Chrome PWA 指南](https://developer.chrome.com/docs/web-platform/pwas/)

---

## 💡 下一步

1. ✅ 构建并测试应用
2. ✅ 在 Chrome 中安装
3. ✅ 测试离线功能
4. ✅ 运行 Lighthouse 审计
5. ✅ 部署到生产环境
6. ✅ 向用户推广 PWA 安装

---

**已就绪！** 您的应用现在是一个完整的 PWA，可以在 Chrome 中安装和离线使用。

