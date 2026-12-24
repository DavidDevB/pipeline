// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { StockPaint } from "@/services/paint.service";
import { PaintList } from "./paint-list";

const decrease = vi.fn(async () => {});
const increase = vi.fn(async () => {});
const remove = vi.fn(async () => {});

function renderList(paints: StockPaint[]) {
  render(
    <PaintList
      paints={paints}
      decreaseAction={decrease}
      increaseAction={increase}
      removeAction={remove}
    />,
  );
}

const vert = { id: 1, color: "#4A6B3A", quantity: 2, soldOut: false };
const bleu = { id: 2, color: "#112233", quantity: 1, soldOut: false };
const epuisee = { ...vert, quantity: 0, soldOut: true };

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("PaintList", () => {
  it("affiche une pastille #4A6B3A avec « 2 »", () => {
    renderList([vert]);

    const swatch = screen.getByRole("img", { name: "Couleur #4A6B3A" });
    expect(swatch.style.backgroundColor).toBe("rgb(74, 107, 58)");
    const item = screen.getByRole("listitem");
    expect(within(item).getByText("2")).toBeDefined();
  });

  it("indique un stock vide", () => {
    renderList([]);

    expect(screen.getByText("Aucune peinture en stock.")).toBeDefined();
  });

  it("diminue la bonne peinture au clic sur « − »", async () => {
    renderList([vert, bleu]);

    fireEvent.click(screen.getByRole("button", { name: "Diminuer la quantité de #112233" }));

    await waitFor(() => expect(decrease).toHaveBeenCalledOnce());
    expect(decrease).toHaveBeenCalledWith(bleu.id, expect.anything());
    expect(increase).not.toHaveBeenCalled();
  });

  it("affiche « Épuisée » et la quantité 0 pour une peinture épuisée", () => {
    renderList([epuisee]);

    expect(screen.getByText("Épuisée")).toBeDefined();
    expect(screen.getByText("0")).toBeDefined();
  });

  it("n'affiche pas « Épuisée » pour une peinture en stock", () => {
    renderList([vert]);

    expect(screen.queryByText("Épuisée")).toBeNull();
  });

  it("désactive « − » à 0 : cliquer ne change rien", async () => {
    renderList([epuisee]);

    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Diminuer la quantité de #4A6B3A",
    });
    fireEvent.click(button);
    await new Promise((resolve) => setTimeout(resolve));

    expect(button.disabled).toBe(true);
    expect(decrease).not.toHaveBeenCalled();
  });

  it("augmente une peinture épuisée au clic sur « + »", async () => {
    renderList([epuisee]);

    fireEvent.click(screen.getByRole("button", { name: "Augmenter la quantité de #4A6B3A" }));

    await waitFor(() => expect(increase).toHaveBeenCalledOnce());
    expect(increase).toHaveBeenCalledWith(epuisee.id, expect.anything());
    expect(decrease).not.toHaveBeenCalled();
  });
});

describe("retirer une peinture", () => {
  async function askToRemove(color: string) {
    fireEvent.click(screen.getByRole("button", { name: `Retirer ${color} du stock` }));
    return screen.findByRole("alertdialog", { name: `Retirer ${color} de ton stock ?` });
  }

  it("demande une confirmation sans rien retirer", async () => {
    renderList([vert, bleu]);

    const dialog = await askToRemove("#112233");

    expect(within(dialog).getByText("Cette action est définitive.")).toBeDefined();
    expect(remove).not.toHaveBeenCalled();
  });

  it("retire la bonne peinture après confirmation", async () => {
    renderList([vert, bleu]);

    const dialog = await askToRemove("#112233");
    fireEvent.click(within(dialog).getByRole("button", { name: "Retirer" }));

    await waitFor(() => expect(remove).toHaveBeenCalledOnce());
    expect(remove).toHaveBeenCalledWith(bleu.id, expect.anything());
  });

  it("garde la peinture quand on annule", async () => {
    renderList([vert]);

    const dialog = await askToRemove("#4A6B3A");
    fireEvent.click(within(dialog).getByRole("button", { name: "Annuler" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(remove).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: "Couleur #4A6B3A" })).toBeDefined();
  });
});
