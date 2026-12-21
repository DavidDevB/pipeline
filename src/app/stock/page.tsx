import { Suspense } from "react";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaintForm } from "@/components/paint-form";
import { PaintList } from "@/components/paint-list";
import { listStock } from "@/services/paint.service";
import { addPaintAction } from "./actions";

async function Stock() {
  await connection();
  const paints = await listStock();
  return <PaintList paints={paints} />;
}

export default function StockPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Stock</h1>
      <Card>
        <CardHeader>
          <CardTitle>Ajouter une peinture</CardTitle>
        </CardHeader>
        <CardContent>
          <PaintForm action={addPaintAction} />
        </CardContent>
      </Card>
      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <Stock />
      </Suspense>
    </main>
  );
}
