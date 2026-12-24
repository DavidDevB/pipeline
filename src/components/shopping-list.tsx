import { PaintSwatch } from "@/components/paint-swatch";
import { RestockForm, type RestockAction } from "@/components/restock-form";
import type { StockPaint } from "@/services/paint.service";

export function ShoppingList({
  paints,
  restockAction,
}: {
  paints: StockPaint[];
  restockAction: RestockAction;
}) {
  if (paints.length === 0) {
    return (
      <p className="text-muted-foreground">Rien à racheter : aucune peinture épuisée.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {paints.map((paint) => (
        <li
          key={paint.id}
          className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
        >
          <PaintSwatch color={paint.color} />
          <RestockForm paintId={paint.id} color={paint.color} action={restockAction} />
        </li>
      ))}
    </ul>
  );
}
