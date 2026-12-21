import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signUpAction } from "../_lib/auth-actions";

export default function InscriptionPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Créer un compte</CardTitle>
        </CardHeader>
        <CardContent>
          <AuthForm action={signUpAction} submitLabel="Créer mon compte" newPassword />
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          Déjà un compte ?&nbsp;
          <Link href="/connexion" className="text-primary underline-offset-4 hover:underline">
            Se connecter
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
