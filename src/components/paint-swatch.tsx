// Pastille et code d'une couleur de peinture.
export function PaintSwatch({ color }: { color: string }) {
  return (
    <>
      {/* La couleur de la pastille est la donnée elle-même, pas un jeton du thème. */}
      <span
        role="img"
        aria-label={`Couleur ${color}`}
        className="size-8 shrink-0 rounded-full ring-1 ring-border"
        style={{ backgroundColor: color }}
      />
      <span className="font-mono text-sm text-muted-foreground">{color}</span>
    </>
  );
}
