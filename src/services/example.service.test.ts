import { describe, expect, it, vi } from "vitest";
import { getExample } from "@/data/example.repository";
import { getExampleMessage } from "./example.service";

vi.mock("@/data/example.repository", () => ({
  getExample: vi.fn(() => "mocked"),
}));

describe("example.service", () => {
  it("délègue à la couche données", () => {
    expect(getExampleMessage()).toBe("mocked");
    expect(getExample).toHaveBeenCalledOnce();
  });
});
