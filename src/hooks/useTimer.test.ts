import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTimer } from "./useTimer";

describe("useTimer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("counts seconds while running", () => {
    const { result } = renderHook(() => useTimer(true));
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.seconds).toBe(3);
  });

  it("stops counting when running becomes false", () => {
    const { result, rerender } = renderHook(({ running }) => useTimer(running), {
      initialProps: { running: true },
    });
    act(() => vi.advanceTimersByTime(2000));
    rerender({ running: false });
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.seconds).toBe(2);
  });

  it("reset sets it back to zero", () => {
    const { result } = renderHook(() => useTimer(true));
    act(() => vi.advanceTimersByTime(4000));
    act(() => result.current.reset());
    expect(result.current.seconds).toBe(0);
  });
});