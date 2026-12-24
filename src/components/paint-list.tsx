import { Minus, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RemovePaintButton } from "@/components/remove-paint-button";
import type { StockPaint } from "@/services/paint.service";

type PaintAction = (paintId: number) => Promise<void>;

export function PaintList({
  paints,
  decreaseAction,
  increaseAction,
  removeAction,
}: {
  paints: StockPaint[];
  decreaseAction: PaintAction;
  increaseAction: PaintAction;
  removeAction: PaintAction;
}) {
  if (paints.length === 0) {
    return (
      <p className="text-muted-foreground">Aucune peinture en stock.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {paints.map((paint) => (
        <li
          key={paint.id}
          className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
        >
          {/* La couleur de la pastille est la donnée elle-même, pas un jeton du thème. */}
          <span
            role="img"
            aria-label={`Couleur ${paint.color}`}
            className="size-8 shrink-0 rounded-full ring-1 ring-border"
            style={{ backgroundColor: paint.color }}
          />
          <span className="font-mono text-sm text-muted-foreground">
            {paint.color}
          </span>
          {paint.soldOut && <Badge variant="destructive">Épuisée</Badge>}
          <div className="ml-auto flex items-center gap-2">
            <form action={decreaseAction.bind(null, paint.id)}>
              <Button
                type="submit"
                variant="outline"
                size="icon"
                aria-label={`Diminuer la quantité de ${paint.color}`}
                disabled={paint.soldOut}
              >
                <Minus />
              </Button>
            </form>
            <span className="min-w-8 text-center text-lg font-semibold">{paint.quantity}</span>
            <form action={increaseAction.bind(null, paint.id)}>
              <Button
                type="submit"
                variant="outline"
                size="icon"
                aria-label={`Augmenter la quantité de ${paint.color}`}
              >
                <Plus />
              </Button>
            </form>
            <RemovePaintButton
              color={paint.color}
              action={removeAction.bind(null, paint.id)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
