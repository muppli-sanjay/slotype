import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { THEME_STORAGE_KEY, isThemePreference, useTheme } from "./useTheme";

const root = document.documentElement;

describe("isThemePreference", () => {
  it("accepts only the three known values", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("blue")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });
});

describe("useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    root.removeAttribute("data-theme");
  });

  it("defaults to system and sets no data-theme", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current[0]).toBe("system");
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  it("applies a saved dark theme", () => {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify("dark"));
    renderHook(() => useTheme());
    expect(root.getAttribute("data-theme")).toBe("dark");
  });

  it("switches theme, updates the attribute and saves the choice", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current[1]("light"));
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('"light"');

    act(() => result.current[1]("system"));
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  it("ignores an invalid saved value", () => {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify("purple"));
    const { result } = renderHook(() => useTheme());
    expect(result.current[0]).toBe("system");
  });
});