import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaintForm } from "@/components/paint-form";
import { PaintList } from "@/components/paint-list";
import { listStock } from "@/services/paint.service";
import { logoutAction } from "../_lib/auth-actions";
import { requireUser } from "../_lib/session";
import {
  addPaintAction,
  decreaseQuantityAction,
  increaseQuantityAction,
  removePaintAction,
} from "./actions";

// Tout le contenu du stock attend la session : un visiteur est redirigé avant d'en voir quoi que ce soit.
async function Stock() {
  const user = await requireUser();
  const paints = await listStock(user.id);
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{user.email}</p>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Se déconnecter
          </Button>
        </form>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Ajouter une peinture</CardTitle>
        </CardHeader>
        <CardContent>
          <PaintForm action={addPaintAction} />
        </CardContent>
      </Card>
      <PaintList
        paints={paints}
        decreaseAction={decreaseQuantityAction}
        increaseAction={increaseQuantityAction}
        removeAction={removePaintAction}
      />
    </>
  );
}

export default function StockPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">Stock</h1>
        <Button variant="link" nativeButton={false} render={<Link href="/courses" />}>
          Liste de courses
        </Button>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <Stock />
      </Suspense>
    </main>
  );
}
