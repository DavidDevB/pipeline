import type { Paint } from "@/services/paint.service";

export function PaintList({ paints }: { paints: Paint[] }) {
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
          <span className="ml-auto text-lg font-semibold">{paint.quantity}</span>
        </li>
      ))}
    </ul>
  );
}
