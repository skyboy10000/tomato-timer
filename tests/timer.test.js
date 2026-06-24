import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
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

describe('Timer.tick()', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('running 1 秒后 tick() 减少 1 秒', () => {
    const t = createTimer();
    t.start();
    vi.advanceTimersByTime(1000);
    t.tick();
    expect(t.getRemainingSec()).toBe(1500 - 1);
  });

  it('running 60 秒后 tick() 减少 60 秒', () => {
    const t = createTimer();
    t.start();
    vi.advanceTimersByTime(60_000);
    t.tick();
    expect(t.getRemainingSec()).toBe(1500 - 60);
  });

  it('paused 期间 tick() 不改变 remainingSec', () => {
    const t = createTimer();
    t.start();
    vi.advanceTimersByTime(10_000);
    t.pause();
    vi.advanceTimersByTime(30_000);
    t.tick();
    expect(t.getRemainingSec()).toBe(1500 - 10);
  });

  it('pause 5 秒再 resume，10 秒后 tick() 显示 10 秒流逝（非 15）', () => {
    const t = createTimer();
    t.start();
    vi.advanceTimersByTime(5_000);
    t.pause();
    vi.advanceTimersByTime(5_000);
    t.start();
    vi.advanceTimersByTime(10_000);
    t.tick();
    expect(t.getRemainingSec()).toBe(1500 - 5 - 10);
  });

  it('倒计时归零时自动切到 finished', () => {
    const t = createTimer({ initialSec: 3 });
    t.start();
    vi.advanceTimersByTime(3_000);
    t.tick();
    expect(t.getPhase()).toBe('finished');
    expect(t.getRemainingSec()).toBe(0);
  });

  it('idle 状态下 tick() 是 no-op', () => {
    const t = createTimer();
    vi.advanceTimersByTime(5000);
    t.tick();
    expect(t.getRemainingSec()).toBe(1500);
  });

  it('finished 状态下 tick() 是 no-op', () => {
    const t = createTimer({ initialSec: 2 });
    t.start();
    vi.advanceTimersByTime(2_000);
    t.tick();
    expect(t.getPhase()).toBe('finished');
    vi.advanceTimersByTime(5000);
    t.tick();
    expect(t.getRemainingSec()).toBe(0);
  });
});

describe('Timer.setDuration()', () => {
  it('合法值（1-180 分钟）返回 { ok: true } 并更新', () => {
    const t = createTimer();
    const result = t.setDuration(45);
    expect(result).toEqual({ ok: true });
    expect(t.getTotalSec()).toBe(45 * 60);
    expect(t.getRemainingSec()).toBe(45 * 60);
  });

  it('setDuration(0) 返回错误对象，不修改状态', () => {
    const t = createTimer();
    const result = t.setDuration(0);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('1-180');
    expect(t.getTotalSec()).toBe(1500);
  });

  it('setDuration(-5) 返回错误对象', () => {
    const t = createTimer();
    const result = t.setDuration(-5);
    expect(result.ok).toBe(false);
  });

  it('setDuration(181) 返回错误对象', () => {
    const t = createTimer();
    const result = t.setDuration(181);
    expect(result.ok).toBe(false);
  });

  it('setDuration(1.5) 返回错误对象（非整数）', () => {
    const t = createTimer();
    const result = t.setDuration(1.5);
    expect(result.ok).toBe(false);
  });

  it('running 状态下 setDuration 返回错误（不可中途修改）', () => {
    const t = createTimer();
    t.start();
    const result = t.setDuration(60);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('运行中');
  });
});

describe('Timer onFinish callback', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('归零时调用 onFinish 回调', () => {
    const onFinish = vi.fn();
    const t = createTimer({ initialSec: 2, onFinish });
    t.start();
    vi.advanceTimersByTime(2_000);
    t.tick();
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('onFinish 不会重复触发', () => {
    const onFinish = vi.fn();
    const t = createTimer({ initialSec: 2, onFinish });
    t.start();
    vi.advanceTimersByTime(2_000);
    t.tick();
    t.tick();
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
