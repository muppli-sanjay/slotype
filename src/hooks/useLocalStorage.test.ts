import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useLocalStorage } from "./useLocalStorage";

const isNumber = (value: unknown): value is number => typeof value === "number";

describe("useLocalStorage", () => {
  beforeEach(() => localStorage.clear());

  it("returns the initial value when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage("k", 7, isNumber));
    expect(result.current[0]).toBe(7);
  });

  it("loads a valid stored value", () => {
    localStorage.setItem("k", JSON.stringify(5));
    const { result } = renderHook(() => useLocalStorage("k", 0, isNumber));
    expect(result.current[0]).toBe(5);
  });

  it("falls back when the stored value has the wrong shape", () => {
    localStorage.setItem("k", JSON.stringify("oops"));
    const { result } = renderHook(() => useLocalStorage("k", 0, isNumber));
    expect(result.current[0]).toBe(0);
  });

  it("falls back when the stored text is not valid JSON", () => {
    localStorage.setItem("k", "{not json");
    const { result } = renderHook(() => useLocalStorage("k", 0, isNumber));
    expect(result.current[0]).toBe(0);
  });

  it("saves updates", () => {
    const { result } = renderHook(() => useLocalStorage("k", 0, isNumber));
    act(() => result.current[1](9));
    expect(localStorage.getItem("k")).toBe("9");
  });
});