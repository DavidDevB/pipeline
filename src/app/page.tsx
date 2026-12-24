import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-8 px-6 py-24">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight">Pipeline</h1>
        <p className="text-lg text-muted-foreground">
          Le stock de peintures de tes figurines : ce que tu as, ce qui est
          épuisé, ce qu&apos;il faut racheter.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" nativeButton={false} render={<Link href="/stock" />}>
          Ajouter une peinture
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/courses" />}
        >
          Liste de courses
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="link" nativeButton={false} render={<Link href="/connexion" />}>
          Se connecter
        </Button>
        <Button variant="link" nativeButton={false} render={<Link href="/inscription" />}>
          Créer un compte
        </Button>
      </div>
    </main>
  );
}
