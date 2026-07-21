import { describe, it, expect, vi } from "vitest";
import handler from "./geo";

function createRes() {
  return {
    statusCode: undefined as number | undefined,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    setHeader(name: string, value: string) {
      this.headers[name] = value;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}

describe("api/geo handler", () => {
  it("returns the country code from the Vercel geo header", () => {
    const req = { headers: { "x-vercel-ip-country": "BG" } };
    const res = createRes();

    handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ country_code: "BG" });
    expect(res.headers["Cache-Control"]).toBe("private, no-store");
  });

  it("returns a null country code when the header is absent", () => {
    const req = { headers: {} };
    const res = createRes();

    handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ country_code: null });
    expect(res.headers["Cache-Control"]).toBeUndefined();
  });
});
