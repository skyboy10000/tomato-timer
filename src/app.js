import { invoke } from '@tauri-apps/api/core';
import { createTimer } from './timer.js';

// 状态机实例（带 onFinish 回调）
const timer = createTimer({
  onFinish: async () => {
    // 任务 22 实现：播放提示音 + 弹窗
    try {
      const audio = document.getElementById('alert-sound');
      audio.currentTime = 0;
      await audio.play();
    } catch (err) {
      console.warn('Audio play failed:', err);
    }
    const minutes = Math.round(timer.getTotalSec() / 60);
    try {
      await invoke('show_alert', { minutes });
    } catch (err) {
      console.error('Show alert failed:', err);
    }
  },
});

// DOM 引用
const els = {
  body: document.body,
  ring: document.querySelector('#ring .progress'),
  timeText: document.getElementById('time-text'),
  inputSection: document.getElementById('input-section'),
  input: document.getElementById('duration-input'),
  inputError: document.getElementById('input-error'),
  startBtn: document.getElementById('start-btn'),
  resetBtn: document.getElementById('reset-btn'),
  pinBtn: document.getElementById('pin-btn'),
};

// SVG 圆环参数
const RING_RADIUS = 140;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// 格式化 mm:ss
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// 渲染函数
function render() {
  const phase = timer.getPhase();
  const total = timer.getTotalSec();
  const remaining = timer.getRemainingSec();

  els.body.dataset.phase = phase;

  // 圆环 dashoffset
  const offset = RING_CIRCUMFERENCE * (1 - remaining / total);
  els.ring.style.strokeDashoffset = String(offset);

  // 时间文本
  els.timeText.textContent = formatTime(remaining);

  // 输入框可见性
  els.inputSection.hidden = (phase === 'running' || phase === 'paused');

  // 按钮可见性 + 文本
  if (phase === 'idle' || phase === 'finished') {
    els.startBtn.hidden = false;
    els.startBtn.textContent = phase === 'finished' ? '重置' : '开始';
    els.resetBtn.hidden = true;
  } else {
    els.startBtn.hidden = false;
    els.startBtn.textContent = phase === 'paused' ? '继续' : '暂停';
    els.resetBtn.hidden = false;
  }
}

// ===== 按钮事件 =====

els.startBtn.addEventListener('click', () => {
  const phase = timer.getPhase();

  if (phase === 'idle' || phase === 'finished') {
    if (phase === 'finished') {
      timer.reset();
    }
    timer.start();
    requestAnimationFrame(tickLoop);
  } else if (phase === 'running') {
    timer.pause();
  } else if (phase === 'paused') {
    timer.start();
    requestAnimationFrame(tickLoop);
  }
  render();
});

els.resetBtn.addEventListener('click', () => {
  timer.reset();
  render();
});

// ===== tick loop（rAF 60fps） =====
function tickLoop() {
  const phase = timer.getPhase();
  if (phase !== 'running') {
    return;
  }
  timer.tick();
  render();
  requestAnimationFrame(tickLoop);
}

// ===== 输入框事件 =====

function showInputError(msg) {
  els.inputError.textContent = msg;
  els.inputError.hidden = false;
  els.startBtn.disabled = true;
}

function clearInputError() {
  els.inputError.hidden = true;
  els.startBtn.disabled = false;
}

els.input.addEventListener('input', () => {
  const raw = els.input.value.trim();
  if (raw === '') {
    clearInputError();
    return;
  }
  const minutes = Number(raw);
  const result = timer.setDuration(minutes);
  if (!result.ok) {
    showInputError(result.error);
  } else {
    clearInputError();
    render();
  }
});

els.input.addEventListener('blur', () => {
  if (els.input.value.trim() === '') {
    els.input.value = String(timer.getTotalSec() / 60);
  }
});

els.input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    els.input.blur();
  }
});

// ===== 键盘快捷键 =====

document.addEventListener('keydown', (e) => {
  if (document.activeElement === els.input) return;

  if (e.key === ' ') {
    e.preventDefault();
    els.startBtn.click();
  } else if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    els.resetBtn.click();
  } else if (e.key === 't' || e.key === 'T') {
    e.preventDefault();
    els.pinBtn.click();
  }
});

// ===== 置顶按钮（任务 17 IPC 后生效） =====

els.pinBtn.addEventListener('click', async () => {
  try {
    const isOnTop = await invoke('toggle_always_on_top');
    els.pinBtn.classList.toggle('active', isOnTop);
  } catch (err) {
    console.warn('Toggle always-on-top failed:', err);
  }
});

// 初始渲染
render();

// 调试用：暴露 timer
window.__timer = timer;
