import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAction from "@/hooks/useAction";
import rejestracjaService from "@/services/rejestracja.service";

const fields = [
  {
    name: "name",
    label: "Nazwa użytkownika",
    type: "text",
    autoComplete: "name",
    minLength: 3,
  },
  {
    name: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    minLength: 3,
  },
  {
    name: "password",
    label: "Hasło (co najmniej 8 znaków)",
    type: "password",
    autoComplete: "new-password",
    minLength: 8,
  },
  {
    name: "confirmPassword",
    label: "Powtórz hasło",
    type: "password",
    autoComplete: "new-password",
    minLength: 8,
  },
] as const;

const Register = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const register = useAction(
    () =>
      rejestracjaService.create({
        name: form.name,
        email: form.email,
        password: form.password,
      }),
    {
      success: "Konto gotowe. Możesz się zalogować.",
      error: (status) =>
        status === 409
          ? "Użytkownik o podanym adresie e-mail już istnieje"
          : "Nie udało się utworzyć konta. Spróbuj ponownie później.",
      onSuccess: () => navigate("/login", { state }),
    },
  );

  return (
    <AuthLayout
      title="Zarejestruj się"
      text="Dołącz do odkrywców górskich tras. Rejestracja zajmie chwilę."
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.password !== form.confirmPassword) {
            toast.warning("Hasła nie są zgodne");
            return;
          }
          register.mutate();
        }}
      >
        {fields.map(({ name, label, ...input }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={name}>{label}</Label>
            <Input
              id={name}
              required
              value={form[name]}
              onChange={(event) =>
                setForm({ ...form, [name]: event.target.value })
              }
              {...input}
            />
          </div>
        ))}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={register.isPending}
        >
          {register.isPending ? "Tworzenie konta..." : "Zarejestruj się"}
        </Button>
      </form>
      <p className="text-muted-foreground">
        Masz już konto?{" "}
        <Link
          to="/login"
          state={state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Zaloguj się
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
