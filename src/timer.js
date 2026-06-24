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

  return {
    getPhase: () => state.phase,
    getTotalSec: () => state.totalSec,
    getRemainingSec: () => state.remainingSec,
    snapshot: () => ({ ...state }),
  };
}
