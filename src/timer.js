/**
 * Tomato Timer 状态机
 * 纯逻辑模块，无 DOM、无 Tauri 依赖。
 */

const DEFAULT_DURATION_SEC = 25 * 60;

export function createTimer(options = {}) {
  const initialSec = options.initialSec ?? DEFAULT_DURATION_SEC;
  const onFinish = options.onFinish ?? (() => {});

  const state = {
    phase: 'idle',           // 'idle' | 'running' | 'paused' | 'finished'
    totalSec: initialSec,
    remainingSec: initialSec,
    startTs: null,
    pausedAt: null,
    pausedAccumMs: 0,
  };

  function start() {
    if (state.phase === 'paused') {
      // 从暂停恢复：补偿累计暂停时间
      state.pausedAccumMs += Date.now() - state.pausedAt;
      state.pausedAt = null;
      state.phase = 'running';
    } else if (state.phase === 'idle' || state.phase === 'finished') {
      state.startTs = Date.now();
      state.pausedAccumMs = 0;
      state.remainingSec = state.totalSec;
      state.phase = 'running';
    }
    // running 状态下重复 start() 是 no-op
  }

  // 占位：完整实现在任务 5
  function pause() {
    if (state.phase !== 'running') return;
    state.pausedAt = Date.now();
    state.phase = 'paused';
  }

  function reset() {
    state.phase = 'idle';
    state.remainingSec = state.totalSec;
    state.startTs = null;
    state.pausedAt = null;
    state.pausedAccumMs = 0;
  }

  function tick() {
    if (state.phase === 'idle' || state.phase === 'finished') return;
    const referenceTs = state.phase === 'running' ? Date.now() : state.pausedAt;
    const elapsedMs = referenceTs - state.startTs - state.pausedAccumMs;
    const newRemaining = state.totalSec - Math.floor(elapsedMs / 1000);
    state.remainingSec = Math.max(0, newRemaining);
    if (state.remainingSec === 0 && state.phase === 'running') {
      state.phase = 'finished';
      onFinish();
    }
  }

  function setDuration(minutes) {
    if (state.phase === 'running') {
      return { ok: false, error: '运行中无法修改时长' };
    }
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
      return { ok: false, error: '请输入 1-180 之间的整数' };
    }
    state.totalSec = minutes * 60;
    state.remainingSec = state.totalSec;
    return { ok: true };
  }

  return {
    getPhase: () => state.phase,
    getTotalSec: () => state.totalSec,
    getRemainingSec: () => state.remainingSec,
    snapshot: () => ({ ...state }),
    start,
    pause,
    reset,
    tick,
    setDuration,
  };
}
