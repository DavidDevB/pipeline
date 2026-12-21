import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signInAction } from "../_lib/auth-actions";

export default function ConnexionPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Connexion</CardTitle>
        </CardHeader>
        <CardContent>
          <AuthForm action={signInAction} submitLabel="Se connecter" />
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          Pas encore de compte ?&nbsp;
          <Link href="/inscription" className="text-primary underline-offset-4 hover:underline">
            Créer un compte
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
