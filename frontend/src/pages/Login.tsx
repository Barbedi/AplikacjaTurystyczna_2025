import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAction from "@/hooks/useAction";
import { refreshSession } from "@/hooks/useAuth";
import logowanieService from "@/services/logowanie.service";

const errors: Record<number, string> = {
  401: "Nieprawidłowy e-mail lub hasło",
  429: "Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut",
};

const Login = () => {
  const { state } = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useAction(
    async () => {
      await logowanieService.create({ email, password });
      // GuestRoute przenosi zalogowanego na właściwą stronę.
      if (!(await refreshSession())) throw new Error("Brak sesji");
    },
    {
      success: "Zalogowano pomyślnie",
      error: (status) =>
        errors[status ?? 0] ?? "Nie udało się zalogować. Spróbuj później.",
    },
  );

  return (
    <AuthLayout
      title="Zaloguj się"
      text="Wejdź na swój profil, śledź postępy i planuj kolejne wyprawy."
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          login.mutate();
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Hasło</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={login.isPending}
        >
          {login.isPending ? "Logowanie..." : "Zaloguj się"}
        </Button>
      </form>
      <p className="text-muted-foreground">
        Nie masz konta?{" "}
        <Link
          to="/register"
          state={state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Zarejestruj się
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
