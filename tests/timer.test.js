import { describe, it, expect, beforeEach } from 'vitest';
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

describe('Timer.start()', () => {
  let t;
  beforeEach(() => { t = createTimer(); });

  it('idle 状态下 start() 切到 running', () => {
    t.start();
    expect(t.getPhase()).toBe('running');
  });

  it('paused 状态下 start() 切回 running', () => {
    t.start();
    t.pause();
    t.start();
    expect(t.getPhase()).toBe('running');
  });

  it('idle 状态下 start() 记录 startTs（大于 0）', () => {
    const before = Date.now();
    t.start();
    const after = Date.now();
    const snap = t.snapshot();
    expect(snap.startTs).toBeGreaterThanOrEqual(before);
    expect(snap.startTs).toBeLessThanOrEqual(after);
  });

  it('running 状态下再调用 start() 不改变 phase', () => {
    t.start();
    t.start();
    expect(t.getPhase()).toBe('running');
  });
});

describe('Timer.pause()', () => {
  let t;
  beforeEach(() => { t = createTimer(); });

  it('running 状态下 pause() 切到 paused', () => {
    t.start();
    t.pause();
    expect(t.getPhase()).toBe('paused');
  });

  it('pause() 记录 pausedAt 时间戳', () => {
    t.start();
    const before = Date.now();
    t.pause();
    const after = Date.now();
    const snap = t.snapshot();
    expect(snap.pausedAt).toBeGreaterThanOrEqual(before);
    expect(snap.pausedAt).toBeLessThanOrEqual(after);
  });

  it('idle 状态下 pause() 不改变 phase', () => {
    t.pause();
    expect(t.getPhase()).toBe('idle');
  });
});

describe('Timer.reset()', () => {
  it('idle 状态下 reset() 保持 idle', () => {
    const t = createTimer();
    t.reset();
    expect(t.getPhase()).toBe('idle');
    expect(t.getRemainingSec()).toBe(1500);
  });

  it('running 状态下 reset() 回到 idle', () => {
    const t = createTimer();
    t.start();
    t.reset();
    expect(t.getPhase()).toBe('idle');
  });

  it('paused 状态下 reset() 回到 idle', () => {
    const t = createTimer();
    t.start();
    t.pause();
    t.reset();
    expect(t.getPhase()).toBe('idle');
  });

  it('reset() 保留 totalSec（不回到默认 25 分钟）', () => {
    const t = createTimer({ initialSec: 45 * 60 });
    t.start();
    t.reset();
    expect(t.getTotalSec()).toBe(45 * 60);
    expect(t.getRemainingSec()).toBe(45 * 60);
  });

  it('reset() 清空 startTs / pausedAt / pausedAccumMs', () => {
    const t = createTimer();
    t.start();
    t.pause();
    t.reset();
    const snap = t.snapshot();
    expect(snap.startTs).toBeNull();
    expect(snap.pausedAt).toBeNull();
    expect(snap.pausedAccumMs).toBe(0);
  });
});
