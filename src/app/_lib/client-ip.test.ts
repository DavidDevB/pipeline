import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestHeaders, resetNextMocks } from "./next-mocks";
import { readClientIp } from "./client-ip";

vi.mock("next/headers", async () => {
  const { requestHeaders } = await import("./next-mocks");
  return { headers: async () => requestHeaders };
});

beforeEach(() => resetNextMocks());

describe("readClientIp", () => {
  it("renvoie la première adresse de x-forwarded-for", async () => {
    requestHeaders.set("x-forwarded-for", "203.0.113.7, 10.0.0.1");

    expect(await readClientIp()).toBe("203.0.113.7");
  });

  it("renvoie null sans adresse connue", async () => {
    expect(await readClientIp()).toBeNull();
  });
});
