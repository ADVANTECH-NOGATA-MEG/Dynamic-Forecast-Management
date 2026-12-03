#!/usr/bin/env node

/**
 * PWA 配置检查工具
 * 验证应用是否正确配置为 PWA
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const checks = [];

const log = (type, message) => {
  const prefix = {
    '✓': '\x1b[32m✓\x1b[0m',
    '✗': '\x1b[31m✗\x1b[0m',
    '⚠': '\x1b[33m⚠\x1b[0m',
    'ℹ': '\x1b[34mℹ\x1b[0m'
  };
  console.log(`${prefix[type]} ${message}`);
};

const check = (name, condition, message) => {
  const status = condition ? '✓' : '✗';
  log(status, `${name}: ${message}`);
  checks.push({ name, status, message });
  return condition;
};

console.log('\n🔍 PWA 配置检查\n');

// 检查 manifest.json
const manifestPath = path.join(__dirname, 'public/manifest.json');
const hasManifest = fs.existsSync(manifestPath);
check('Manifest', hasManifest, 'public/manifest.json 存在');

if (hasManifest) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    check('  - name', manifest.name, `name: "${manifest.name}"`);
    check('  - short_name', manifest.short_name, `short_name: "${manifest.short_name}"`);
    check('  - icons', manifest.icons?.length > 0, `icons: ${manifest.icons?.length || 0} 个`);
    check('  - start_url', manifest.start_url, `start_url: "${manifest.start_url}"`);
    check('  - scope', manifest.scope, `scope: "${manifest.scope}"`);
    check('  - display', manifest.display, `display: "${manifest.display}"`);
    check('  - theme_color', manifest.theme_color, `theme_color: "${manifest.theme_color}"`);
    check('  - background_color', manifest.background_color, `background_color: "${manifest.background_color}"`);
  } catch (e) {
    log('✗', `manifest.json 格式错误: ${e.message}`);
  }
}

console.log('');

// 检查 Service Worker
const swPath = path.join(__dirname, 'public/service-worker.js');
const hasSW = fs.existsSync(swPath);
check('Service Worker', hasSW, 'public/service-worker.js 存在');

if (hasSW) {
  const swContent = fs.readFileSync(swPath, 'utf-8');
  check('  - install', swContent.includes('self.addEventListener(\'install\''), '有 install 事件监听');
  check('  - activate', swContent.includes('self.addEventListener(\'activate\''), '有 activate 事件监听');
  check('  - fetch', swContent.includes('self.addEventListener(\'fetch\''), '有 fetch 事件监听');
  check('  - caching', swContent.includes('CACHE_NAME'), '有缓存逻辑');
}

console.log('');

// 检查 index.html
const htmlPath = path.join(__dirname, 'index.html');
const hasHtml = fs.existsSync(htmlPath);
check('HTML', hasHtml, 'index.html 存在');

if (hasHtml) {
  const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
  check('  - manifest', htmlContent.includes('manifest.json'), '包含 manifest.json 链接');
  check('  - viewport', htmlContent.includes('viewport'), '包含 viewport meta 标签');
  check('  - theme-color', htmlContent.includes('theme-color'), '包含 theme-color meta 标签');
  check('  - apple-touch', htmlContent.includes('apple-touch-icon'), '包含 apple-touch-icon');
}

console.log('');

// 检查 Service Worker 注册脚本
const swRegPath = path.join(__dirname, 'src/service-worker-register.js');
const hasSwReg = fs.existsSync(swRegPath);
check('SW Register Script', hasSwReg, 'src/service-worker-register.js 存在');

if (hasSwReg) {
  const swRegContent = fs.readFileSync(swRegPath, 'utf-8');
  check('  - register', swRegContent.includes('navigator.serviceWorker.register'), '有注册逻辑');
  check('  - updatefound', swRegContent.includes('updatefound'), '监听更新事件');
}

console.log('');

// 检查 main.jsx
const mainPath = path.join(__dirname, 'src/main.jsx');
const hasMain = fs.existsSync(mainPath);
check('Main Entry', hasMain, 'src/main.jsx 存在');

if (hasMain) {
  const mainContent = fs.readFileSync(mainPath, 'utf-8');
  check('  - SW import', mainContent.includes('service-worker-register'), '导入 Service Worker 注册脚本');
  check('  - SW call', mainContent.includes('registerServiceWorker()'), '调用 registerServiceWorker()');
}

console.log('');

// 检查 vite.config.js
const viteConfigPath = path.join(__dirname, 'vite.config.js');
const hasViteConfig = fs.existsSync(viteConfigPath);
check('Vite Config', hasViteConfig, 'vite.config.js 存在');

if (hasViteConfig) {
  const viteContent = fs.readFileSync(viteConfigPath, 'utf-8');
  check('  - react', viteContent.includes('@vitejs/plugin-react'), '配置 React 插件');
  check('  - server', viteContent.includes('server:'), '配置服务器');
  check('  - build', viteContent.includes('build:'), '配置构建');
}

console.log('');

// 检查 package.json
const pkgPath = path.join(__dirname, 'package.json');
const hasPkg = fs.existsSync(pkgPath);
check('Package.json', hasPkg, 'package.json 存在');

if (hasPkg) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  check('  - build script', pkg.scripts?.build, '有 build 脚本');
  check('  - preview script', pkg.scripts?.preview, '有 preview 脚本');
  check('  - react', pkg.dependencies?.react, '安装了 React');
  check('  - vite', pkg.devDependencies?.vite, '安装了 Vite');
}

console.log('');

// 检查 PWA 样式
const styleFile = path.join(__dirname, 'src/styles/pwa.css');
const hasStyle = fs.existsSync(styleFile);
check('PWA Styles', hasStyle, 'src/styles/pwa.css 存在');

console.log('');

// 检查 PWA 组件
const componentFile = path.join(__dirname, 'src/components/PWAInstallPrompt.jsx');
const hasComponent = fs.existsSync(componentFile);
check('PWA Component', hasComponent, 'src/components/PWAInstallPrompt.jsx 存在');

console.log('');

// 总结
const passed = checks.filter(c => c.status === '✓').length;
const failed = checks.filter(c => c.status === '✗').length;

console.log('━'.repeat(50));
console.log(`总计: ${checks.length} 项检查 | ${passed} 项通过 | ${failed} 项失败`);
console.log('━'.repeat(50));

if (failed > 0) {
  log('✗', '⚠️  请修复上述问题再继续');
  process.exit(1);
} else {
  log('✓', '✅ 所有检查通过！您的应用已准备就绪');
  console.log('\n下一步:');
  console.log('1. npm run build        # 构建生产版本');
  console.log('2. npm run preview      # 预览构建结果');
  console.log('3. 在 Chrome 中安装应用');
  console.log('4. 测试离线功能');
  console.log('\n');
  process.exit(0);
}
