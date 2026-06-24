import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';

// 监听来自主窗口的 set-minutes 事件
listen('set-minutes', (event) => {
  const minutes = event.payload;
  document.getElementById('alert-subtitle').textContent = `你专注了 ${minutes} 分钟`;
});

// 关闭按钮
document.getElementById('ok-btn').addEventListener('click', async () => {
  try {
    await invoke('hide_alert');
  } catch (err) {
    console.error('Hide alert failed:', err);
  }
});

// 也支持按 Enter / Esc 关闭
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === 'Escape') {
    document.getElementById('ok-btn').click();
  }
});

// 防止用户用 Alt+F4 关闭弹窗（强制走 hide_alert）
const currentWindow = getCurrentWindow();
currentWindow.onCloseRequested(async (event) => {
  event.preventDefault();
  try {
    await invoke('hide_alert');
  } catch (err) {
    console.error('Hide alert failed:', err);
  }
});
