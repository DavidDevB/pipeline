// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Example } from "./example";

afterEach(cleanup);

describe("Example", () => {
  it("affiche le message", () => {
    render(<Example message="example" />);
    expect(screen.getByText("example")).toBeDefined();
  });
});
