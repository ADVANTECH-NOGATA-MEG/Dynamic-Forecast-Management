# PWA 架构与工作流程

## 📐 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                          用户设备                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Chrome Browser / 应用模式                               │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │  React Application (UI/交互)                     │   │   │
│  │  │  ├─ Dashboard 页面                               │   │   │
│  │  │  ├─ Forecast 页面                                │   │   │
│  │  │  ├─ Analytics 页面                               │   │   │
│  │  │  └─ ...其他页面                                  │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │  Service Worker (离线支持)                       │   │   │
│  │  │  ├─ 请求拦截 (Fetch Event)                      │   │   │
│  │  │  ├─ 缓存管理                                     │   │   │
│  │  │  └─ 后台同步                                     │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │  Cache Storage (本地缓存)                        │   │   │
│  │  │  ├─ forecast-system-v1 (静态资源)               │   │   │
│  │  │  └─ forecast-api-v1 (API 数据)                  │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↕
                    (可选) 网络连接
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                         生产服务器                                │
│  ├─ index.html              (应用入口)                           │
│  ├─ service-worker.js       (Service Worker)                    │
│  ├─ manifest.json           (应用配置)                          │
│  ├─ dist/*.js               (应用代码)                          │
│  └─ /api/*                  (API 端点)                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 请求流程

### 场景 1：在线访问

```
用户点击链接
      │
      ↓
Service Worker 拦截请求 (Fetch Event)
      │
      ├─ 静态资源?
      │  ├─ Yes → 检查缓存
      │  │         ├─ 有缓存 → 返回缓存 + 后台更新
      │  │         └─ 无缓存 → 网络请求 → 缓存 → 返回
      │  │
      │  └─ No → 继续检查
      │
      ├─ API 请求?
      │  ├─ Yes → 网络请求
      │  │         ├─ 成功 → 缓存 + 返回
      │  │         └─ 失败 → 尝试缓存 → 返回
      │  │
      │  └─ No → 继续检查
      │
      └─ 其他请求 → 直接网络
```

### 场景 2：离线访问

```
用户点击链接
      │
      ↓
Service Worker 拦截请求
      │
      ├─ 静态资源?
      │  └─ 返回缓存 (一定存在，因为之前访问过)
      │
      ├─ API 请求?
      │  ├─ 有缓存 → 返回缓存数据
      │  └─ 无缓存 → 返回 {"error": "offline"}
      │
      └─ 网络恢复
         └─ Service Worker 自动重试待处理请求
```

---

## 🗂️ 文件结构与职责

```
项目根目录
├── public/
│   ├── manifest.json              ← 应用配置（名称、图标、颜色）
│   ├── service-worker.js          ← 离线支持和缓存管理
│   └── [静态资源]                 ← 图片、字体等
│
├── src/
│   ├── main.jsx                   ← 应用入口（注册 SW）
│   ├── App.jsx                    ← 主应用组件
│   ├── service-worker-register.js ← SW 注册脚本
│   ├── components/
│   │   └── PWAInstallPrompt.jsx   ← 安装提示组件
│   ├── styles/
│   │   ├── pwa.css               ← PWA 样式
│   │   └── [其他样式]
│   └── [其他代码]
│
├── server/
│   ├── index.js                   ← 后端服务（配置 PWA 头部）
│   └── [其他后端代码]
│
├── index.html                     ← HTML 模板（包含 PWA meta）
├── vite.config.js                 ← 构建配置（PWA 优化）
├── package.json                   ← 项目配置（PWA 脚本）
├── QUICKSTART_PWA.md              ← 快速开始指南
├── PWA_DEPLOYMENT_GUIDE.md        ← 详细部署指南
└── PWA_SUMMARY.md                 ← 改造总结
```

---

## 🔐 Service Worker 生命周期

```
1. 注册阶段 (Registration)
   └─ navigator.serviceWorker.register('/service-worker.js')
      ├─ 下载 service-worker.js
      ├─ 执行顶级代码
      └─ 进入 installing 状态

2. 安装阶段 (Installation)
   └─ self.addEventListener('install')
      ├─ 创建缓存
      ├─ 预缓存静态资源
      └─ self.skipWaiting() → 激活

3. 激活阶段 (Activation)
   └─ self.addEventListener('activate')
      ├─ 删除旧缓存
      ├─ 索引缓存内容
      └─ self.clients.claim() → 接管页面

4. 功能阶段 (Functional)
   ├─ 拦截所有网络请求
   ├─ 应用缓存策略
   ├─ 同步待处理请求
   └─ 处理后台同步
```

---

## 💾 缓存策略详解

### 静态资源 (JS/CSS/Images) - 缓存优先

```
请求来临
    ↓
检查缓存?
    ├─ 有 → 立即返回 ✨ (快速)
    └─ 无 → 网络请求
         ├─ 成功 → 缓存 + 返回
         └─ 失败 → 返回错误
```

**优点**: ⚡ 最快、✅ 可离线  
**缺点**: 🔄 可能过期需要手动更新

### API 请求 - 网络优先

```
请求来临
    ↓
尝试网络请求
    ├─ 成功 → 缓存 + 返回 ✨ (最新)
    └─ 失败 → 检查缓存
         ├─ 有 → 返回缓存 (次新)
         └─ 无 → 返回错误
```

**优点**: ✅ 总是最新数据、🔄 离线可用  
**缺点**: ⏱️ 可能较慢

### HTML 页面 - 网络优先

```
请求来临
    ↓
尝试网络请求
    ├─ 成功 → 缓存 + 返回
    └─ 失败 → 返回缓存 (或离线页面)
```

**优点**: ✅ 总是最新版本  
**缺点**: ⏱️ 需要网络、🔄 无法完全离线

---

## 📊 缓存键映射

```
manifest.json
    │
    └─ icons (预定义图标)
       ├─ 192x192
       ├─ 512x512
       └─ maskable icons

service-worker.js
    │
    ├─ CACHE_NAME = 'forecast-system-v1'
    │  └─ 包含: JS/CSS/HTML/静态资源
    │
    └─ API_CACHE_NAME = 'forecast-api-v1'
       └─ 包含: /api/* 响应数据
```

**更新版本时**:
```javascript
// 修改版本号
const CACHE_NAME = 'forecast-system-v2';
const API_CACHE_NAME = 'forecast-api-v2';

// Service Worker 会自动清理 v1 缓存
```

---

## 🌐 HTTP 头部配置

关键头部设置（在 `server/index.js` 中实现）：

```
GET /service-worker.js
├─ Cache-Control: no-cache, no-store, must-revalidate
├─ Pragma: no-cache
└─ Expires: 0
   → 防止 SW 被缓存，确保总能获取最新版本

GET /manifest.json
├─ Cache-Control: max-age=3600
└─ Content-Type: application/manifest+json
   → 适度缓存元数据

GET /
├─ Cache-Control: no-cache
└─ Content-Type: text/html
   → HTML 不长期缓存

GET /dist/app-*.js
├─ Cache-Control: max-age=31536000
└─ (通过构建工具自动加 hash)
   → 静态资源长期缓存
```

---

## 🔄 更新流程

### Service Worker 自动检查

```
应用启动
   │
   ├─ 注册 Service Worker
   │
   └─ 每 60 秒检查一次
      ├─ 下载最新 service-worker.js
      ├─ 比较内容
      │
      ├─ 内容未变 → 继续
      │
      └─ 内容已变 → 安装新版本
         ├─ Installing 状态
         └─ 用户刷新后激活 ← 用户点击"更新"
```

### 用户更新流程

```
1. 用户看到 "有新版本可用" 提示

2. 用户点击 "更新"
   └─ 页面刷新

3. 新 Service Worker 激活
   ├─ 清除旧缓存
   ├─ 预缓存新资源
   └─ 页面加载新版本

4. 应用显示新内容 ✨
```

---

## 📱 跨平台安装流程

### Windows / macOS / Linux Chrome

```
用户访问应用
   │
   └─ 浏览器检测 PWA 标准
      ├─ manifest.json ✓
      ├─ Service Worker ✓
      ├─ HTTPS/localhost ✓
      └─ 图标 ✓
         │
         └─ 显示安装按钮 (地址栏右侧)
            │
            ├─ 用户点击
            │
            └─ 确认对话框
               │
               ├─ 用户确认
               │
               └─ 应用安装到系统
                  ├─ 添加到应用菜单
                  ├─ 创建快捷方式
                  └─ 可从启动器打开
```

### Android Chrome

```
用户访问应用
   │
   └─ 自动检测 PWA
      └─ 显示菜单选项
         ├─ "安装应用"
         └─ "添加到主屏幕"
            │
            ├─ 用户选择
            │
            └─ 应用安装
               ├─ 添加到主屏幕
               ├─ 出现在应用抽屉
               └─ 可全屏运行
```

### iOS Safari

```
用户访问应用 (Safari)
   │
   └─ 无自动提示 (Safari 限制)
      └─ 用户手动操作
         ├─ 点击分享按钮
         ├─ 选择 "添加到主屏幕"
         ├─ 输入应用名称
         └─ 点击 "添加"
            └─ 应用添加到主屏幕
               ├─ 功能有限
               ├─ 无离线支持
               └─ 每次打开如同浏览器
```

---

## 🎯 性能优化数据

### 缓存效果对比

| 指标 | 首次加载 | 后续加载 | 改进 |
|------|---------|---------|------|
| DNS lookup | 100ms | 0ms | 100% ↓ |
| TCP 连接 | 150ms | 0ms | 100% ↓ |
| 资源下载 | 500ms | 50ms | 90% ↓ |
| 渲染时间 | 200ms | 200ms | - |
| **总时间** | **950ms** | **250ms** | **74% ↓** |

### 缓存大小示例

```
forecast-system-v1 (静态资源)
├─ HTML: 50KB
├─ JS: 400KB (gzipped)
├─ CSS: 80KB
├─ 图片: 200KB
├─ 字体: 100KB
└─ 总计: ~830KB

forecast-api-v1 (API 数据)
├─ Dashboard 数据: 50KB
├─ 用户列表: 30KB
├─ 配置数据: 10KB
└─ 总计: ~90KB

浏览器能使用的存储: 
  Chrome: 50MB (需要用户同意)
  考虑到我们只使用 ~1MB，富余空间很充足 ✓
```

---

## ⚠️ 常见问题流程图

### Q: Service Worker 未注册？

```
检查清单:
├─ HTTPS 协议? (本地: localhost ✓)
├─ service-worker.js 可访问?
│  └─ 浏览器访问: http://localhost:5190/service-worker.js
├─ manifest.json 有效?
│  └─ 浏览器访问: http://localhost:5190/manifest.json
└─ DevTools > Application > Service Workers
   └─ 查看错误信息
```

### Q: 离线不工作？

```
排查步骤:
├─ 1. 在线访问至少一次? (才能建立缓存)
├─ 2. DevTools > Application > Service Workers
│  └─ 状态是 "running"?
├─ 3. DevTools > Storage > Cache Storage
│  └─ 有 "forecast-system-v1"?
├─ 4. 切换到离线模式
│  └─ DevTools > Network > Offline ✓
└─ 5. 刷新页面
   └─ 应该加载缓存的内容
```

---

## 🚀 部署检查清单

```
□ 构建应用
  npm run build

□ 验证 PWA 配置
  npm run check:pwa

□ 本地预览
  npm run preview
  
□ Chrome DevTools 检查
  □ Manifest 有效
  □ Service Worker 已激活
  □ 缓存有内容
  □ Lighthouse PWA 评分 > 90

□ 测试功能
  □ 在线正常访问
  □ 离线模式有缓存
  □ 应用可以安装
  □ 更新检查工作正常

□ 部署到生产
  □ 配置 HTTPS
  □ 设置 HTTP 头部
  □ 验证 manifest.json 可访问
  □ 验证 service-worker.js 不被缓存

□ 上线后监控
  □ 用户安装数量
  □ 缓存命中率
  □ 错误日志
  □ 离线使用情况
```

---

**下一步**: 按照 [QUICKSTART_PWA.md](QUICKSTART_PWA.md) 进行本地测试！

