"use server";

import { refresh } from "next/cache";
import type { PaintFormState } from "@/components/paint-form";
import {
  addPaint,
  decreaseQuantity,
  increaseQuantity,
  removePaint,
  type AddPaintError,
} from "@/services/paint.service";
import { requireUser } from "../_lib/session";

const messages: Record<AddPaintError, string> = {
  couleur_invalide: "Choisis une couleur.",
  quantite_invalide: "La quantité doit être un nombre entier positif ou nul.",
  deja_en_stock: "Cette couleur est déjà dans ton stock.",
};

export async function addPaintAction(
  _state: PaintFormState,
  formData: FormData,
): Promise<PaintFormState> {
  const user = await requireUser();
  const result = await addPaint(user.id, {
    color: formData.get("color"),
    quantity: formData.get("quantity"),
  });
  if (!result.ok) return { error: messages[result.error] };

  refresh();
  return { error: null };
}

export async function decreaseQuantityAction(paintId: number): Promise<void> {
  const user = await requireUser();
  await decreaseQuantity(user.id, paintId);
  refresh();
}

export async function increaseQuantityAction(paintId: number): Promise<void> {
  const user = await requireUser();
  await increaseQuantity(user.id, paintId);
  refresh();
}

export async function removePaintAction(paintId: number): Promise<void> {
  const user = await requireUser();
  await removePaint(user.id, paintId);
  refresh();
}
