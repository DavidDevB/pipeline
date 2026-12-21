// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { PaintList } from "./paint-list";

afterEach(cleanup);

describe("PaintList", () => {
  it("affiche une pastille #4A6B3A avec « 2 »", () => {
    render(<PaintList paints={[{ id: 1, color: "#4A6B3A", quantity: 2 }]} />);

    const swatch = screen.getByRole("img", { name: "Couleur #4A6B3A" });
    expect(swatch.style.backgroundColor).toBe("rgb(74, 107, 58)");
    const item = screen.getByRole("listitem");
    expect(within(item).getByText("2")).toBeDefined();
  });

  it("indique un stock vide", () => {
    render(<PaintList paints={[]} />);

    expect(screen.getByText("Aucune peinture en stock.")).toBeDefined();
  });
});
