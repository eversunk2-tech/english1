import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionWindow, titleChars, type MotionState } from '../../src/ui/motion.ts';

describe('v13 titleChars (spec 22.5-5)', () => {
  it("'Catch the Word!' → 낱말 3개·글자 13개·마지막 낱말만 강조, 이으면 원문", () => {
    const w = titleChars('Catch the Word!');
    expect(w.map((x) => x.text)).toEqual(['Catch', 'the', 'Word!']);
    expect(w.reduce((n, x) => n + x.chars.length, 0)).toBe(13);
    expect(w.map((x) => x.accent)).toEqual([false, false, true]);
    expect(w.map((x) => x.chars.join('')).join(' ')).toBe('Catch the Word!');
  });
  it('낱말 하나면 강조 없음', () => {
    expect(titleChars('Hi')).toEqual([{ text: 'Hi', chars: ['H', 'i'], accent: false }]);
  });
});

describe('v13 MotionWindow (spec 22.5-3, 5초 움직임 창)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('시작 → live, 5000ms → rest, 4999ms에 poke → 9999ms까지 live, stop 뒤 타이머 0', () => {
    vi.useFakeTimers();
    const seen: MotionState[] = [];
    const w = new MotionWindow((s) => seen.push(s));
    expect(w.state).toBe('off');
    w.start();
    expect(w.state).toBe('live');
    vi.advanceTimersByTime(4999);
    expect(w.state).toBe('live');
    w.poke();
    vi.advanceTimersByTime(4999);
    expect(w.state).toBe('live');
    vi.advanceTimersByTime(1);
    expect(w.state).toBe('rest');
    // 쉬는 중 poke → 다시 live
    w.poke();
    expect(w.state).toBe('live');
    w.stop();
    expect(w.state).toBe('off');
    expect(vi.getTimerCount()).toBe(0);
    expect(seen).toEqual(['live', 'rest', 'live', 'off']);
  });

  it('5000ms 뒤 rest(첫 창)', () => {
    vi.useFakeTimers();
    const w = new MotionWindow(() => {});
    w.start();
    vi.advanceTimersByTime(5000);
    expect(w.state).toBe('rest');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('꺼진 뒤 poke는 아무 일도 안 함', () => {
    vi.useFakeTimers();
    const w = new MotionWindow(() => {});
    w.poke();
    expect(w.state).toBe('off');
    expect(vi.getTimerCount()).toBe(0);
  });
});
