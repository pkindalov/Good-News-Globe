import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useIsMobile } from "./use-mobile";

function setInnerWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: width });
}

function stubMatchMedia() {
  const listeners: Array<() => void> = [];
  const mql = {
    addEventListener: (_event: string, cb: () => void) => listeners.push(cb),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation(() => mql)
  );
  return {
    fireChange: () => listeners.forEach((cb) => cb()),
  };
}

describe("useIsMobile", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports false when the viewport is wider than the mobile breakpoint", () => {
    setInnerWidth(1024);
    stubMatchMedia();

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(false);
  });

  it("reports true when the viewport is narrower than the mobile breakpoint", () => {
    setInnerWidth(500);
    stubMatchMedia();

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
  });

  it("updates when the media query change event fires", () => {
    setInnerWidth(1024);
    const { fireChange } = stubMatchMedia();

    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    setInnerWidth(400);
    act(() => {
      fireChange();
    });

    expect(result.current).toBe(true);
  });
});
