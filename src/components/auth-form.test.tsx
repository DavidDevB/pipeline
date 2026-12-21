// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AuthForm, type AuthFormState } from "./auth-form";

afterEach(cleanup);

describe("AuthForm", () => {
  it("envoie l'e-mail et le mot de passe, puis affiche l'erreur renvoyée", async () => {
    const action = vi.fn<(state: AuthFormState, formData: FormData) => Promise<AuthFormState>>(
      async () => ({ error: "E-mail ou mot de passe incorrect." }),
    );
    render(<AuthForm action={action} submitLabel="Se connecter" />);

    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "alice@exemple.fr" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "mauvais" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("E-mail ou mot de passe incorrect.")).toBeDefined();
    const formData = action.mock.calls[0][1];
    expect(formData.get("email")).toBe("alice@exemple.fr");
    expect(formData.get("password")).toBe("mauvais");
  });

  it("masque le mot de passe", () => {
    render(<AuthForm action={vi.fn()} submitLabel="Créer mon compte" />);

    expect(screen.getByLabelText("Mot de passe").getAttribute("type")).toBe("password");
  });
});
