// Service Worker 注册脚本
export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    console.log('[PWA] Service Worker 不被支持');
    return null;
  }

  // Development must always load the current Vite modules. A cache-first
  // worker can otherwise serve an older lazy route after login and crash the UI.
  if (import.meta.env.DEV) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('forecast-'))
          .map((name) => caches.delete(name))
      );
    } catch (error) {
      console.warn('[PWA] Failed to clear development worker:', error);
    }
    return null;
  }

  // wait until the page has loaded, and retry once: the first fetch can fail while the server restarts
  if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
  try {
    const registration = await (async () => {
      try { return await navigator.serviceWorker.register('/service-worker.js', { scope: '/', updateViaCache: 'none' }); }
      catch { await new Promise((r) => setTimeout(r, 3000)); return navigator.serviceWorker.register('/service-worker.js', { scope: '/', updateViaCache: 'none' }); }
    })();

    console.log('[PWA] Service Worker 注册成功:', registration);

    // 检查更新
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          console.log('[PWA] 有新版本可用');
          // 可以显示更新提示
          window.dispatchEvent(new CustomEvent('sw-update-available'));
        }
      });
    });

    // 定期检查更新
    setInterval(() => {
      registration.update();
    }, 60000); // 每分钟检查一次

    return registration;
  } catch (error) {
    console.error('[PWA] Service Worker 注册失败:', error);
    return null;
  }
};

// 检查是否在 PWA 模式下运行
export const isPWAMode = () => {
  return window.matchMedia('(display-mode: standalone)').matches ||
    document.referrer.includes('android-app://') ||
    window.navigator.standalone === true;
};

// 获取 PWA 安装提示
export const setupInstallPrompt = (callback) => {
  let deferredPrompt;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    callback(deferredPrompt);
  });

  return () => deferredPrompt;
};

// 触发 PWA 安装
export const triggerInstall = async (deferredPrompt) => {
  if (!deferredPrompt) return;
  
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`[PWA] 用户选择: ${outcome}`);
  return outcome;
};

// 检查应用是否可安装
export const isAppInstallable = () => {
  return 'BeforeInstallPromptEvent' in window;
};
