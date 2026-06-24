/**
 * Tomato Timer 状态机
 * 纯逻辑模块，无 DOM、无 Tauri 依赖。
 */

const DEFAULT_DURATION_SEC = 25 * 60;

export function createTimer(options = {}) {
  const initialSec = options.initialSec ?? DEFAULT_DURATION_SEC;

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

  return {
    getPhase: () => state.phase,
    getTotalSec: () => state.totalSec,
    getRemainingSec: () => state.remainingSec,
    snapshot: () => ({ ...state }),
    start,
    pause,
    reset,
  };
}
