import { describe, it, expect } from 'vitest';
import { createTimer } from '../src/timer.js';

describe('Timer state object', () => {
  it('初始 phase 是 idle', () => {
    const t = createTimer();
    expect(t.getPhase()).toBe('idle');
  });

  it('初始 totalSec 默认 25 分钟（1500 秒）', () => {
    const t = createTimer();
    expect(t.getTotalSec()).toBe(1500);
  });

  it('初始 remainingSec 等于 totalSec', () => {
    const t = createTimer();
    expect(t.getRemainingSec()).toBe(t.getTotalSec());
  });

  it('初始 startTs / pausedAt / pausedAccumMs 均为 null 或 0', () => {
    const t = createTimer();
    const snap = t.snapshot();
    expect(snap.startTs).toBeNull();
    expect(snap.pausedAt).toBeNull();
    expect(snap.pausedAccumMs).toBe(0);
  });
});
