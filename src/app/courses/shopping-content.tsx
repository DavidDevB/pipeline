import { ShoppingList } from "@/components/shopping-list";
import { listShoppingList } from "@/services/paint.service";
import { requireUser } from "../_lib/session";
import { restockPaintAction } from "./actions";

// La liste attend la session : un visiteur est redirigé avant d'en voir quoi que ce soit.
export async function ShoppingContent() {
  const user = await requireUser();
  const paints = await listShoppingList(user.id);
  return <ShoppingList paints={paints} restockAction={restockPaintAction} />;
}
