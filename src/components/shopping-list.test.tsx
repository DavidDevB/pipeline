// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { RestockAction } from "./restock-form";
import { ShoppingList } from "./shopping-list";

const restock = vi.fn<RestockAction>();
const vert = { id: 1, color: "#4A6B3A", quantity: 0, soldOut: true };
const bleu = { id: 2, color: "#112233", quantity: 0, soldOut: true };

beforeEach(() => {
  restock.mockReset().mockResolvedValue({ error: null });
});
afterEach(cleanup);

function buy(color: string, quantity: string) {
  fireEvent.change(screen.getByLabelText(`Quantité achetée de ${color}`), {
    target: { value: quantity },
  });
  fireEvent.click(screen.getByRole("button", { name: `Rachetée : ${color}` }));
}

describe("ShoppingList", () => {
  it("affiche chaque peinture à racheter", () => {
    render(<ShoppingList paints={[vert, bleu]} restockAction={restock} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const swatch = screen.getByRole("img", { name: "Couleur #4A6B3A" });
    expect(swatch.style.backgroundColor).toBe("rgb(74, 107, 58)");
  });

  it("indique qu'il n'y a rien à racheter", () => {
    render(<ShoppingList paints={[]} restockAction={restock} />);

    expect(screen.getByText("Rien à racheter : aucune peinture épuisée.")).toBeDefined();
  });

  it("envoie la bonne peinture et la quantité achetée", async () => {
    render(<ShoppingList paints={[vert, bleu]} restockAction={restock} />);

    buy("#112233", "2");

    await waitFor(() => expect(restock).toHaveBeenCalledOnce());
    const [paintId, , formData] = restock.mock.calls[0];
    expect(paintId).toBe(bleu.id);
    expect(formData.get("quantity")).toBe("2");
  });

  it("affiche l'erreur renvoyée par l'action", async () => {
    restock.mockResolvedValue({ error: "Quantité refusée" });
    render(<ShoppingList paints={[vert]} restockAction={restock} />);

    buy("#4A6B3A", "0");

    expect(await screen.findByText("Quantité refusée")).toBeDefined();
  });
});
