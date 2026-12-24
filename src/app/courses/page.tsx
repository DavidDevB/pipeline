import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingContent } from "./shopping-content";

export default function CoursesPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">Liste de courses</h1>
        <Button variant="link" nativeButton={false} render={<Link href="/stock" />}>
          Stock
        </Button>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <ShoppingContent />
      </Suspense>
    </main>
  );
}
