import { describe, expect, it } from "vitest";
import { getExample } from "./example.repository";

describe("example.repository", () => {
  it("renvoie la valeur d'exemple", () => {
    expect(getExample()).toBe("example");
  });
});
