// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PaintForm, type PaintFormState } from "./paint-form";

afterEach(cleanup);

describe("PaintForm", () => {
  it("affiche le message d'erreur renvoyé par l'action", async () => {
    const action = vi.fn<(state: PaintFormState, formData: FormData) => Promise<PaintFormState>>(
      async () => ({ error: "Quantité invalide" }),
    );
    render(<PaintForm action={action} />);

    fireEvent.change(screen.getByLabelText("Quantité"), {
      target: { value: "-1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(await screen.findByText("Quantité invalide")).toBeDefined();
    const formData = action.mock.calls[0][1];
    expect(formData.get("quantity")).toBe("-1");
  });
});
