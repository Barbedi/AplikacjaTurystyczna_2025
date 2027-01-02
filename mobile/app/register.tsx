import { useState } from "react";
import { TextInputProps, View } from "react-native";
import { Link, useRouter } from "expo-router";
import AuthLayout from "@/src/components/AuthLayout";
import { Button } from "@/src/components/ui/Button";
import { Field } from "@/src/components/ui/Field";
import { Text } from "@/src/components/ui/Text";
import rejestracjaService from "@/src/services/rejestracja.service";
import { toast } from "@/src/utils/toast";

const emptyForm = { name: "", email: "", password: "", confirmPassword: "" };

const password: TextInputProps = {
  secureTextEntry: true,
  autoComplete: "new-password",
  textContentType: "newPassword",
};

const fields: ({ name: keyof typeof emptyForm; label: string } & TextInputProps)[] =
  [
    { name: "name", label: "Nazwa użytkownika", autoComplete: "name" },
    {
      name: "email",
      label: "E-mail",
      keyboardType: "email-address",
      autoCapitalize: "none",
      autoCorrect: false,
      autoComplete: "email",
    },
    { name: "password", label: "Hasło (co najmniej 8 znaków)", ...password },
    { name: "confirmPassword", label: "Powtórz hasło", ...password },
  ];

function validate(form: typeof emptyForm) {
  if (form.name.trim().length < 3) return "Nazwa musi mieć co najmniej 3 znaki";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Podaj poprawny e-mail";
  if (form.password.length < 8) return "Hasło musi mieć co najmniej 8 znaków";
  if (form.password !== form.confirmPassword) return "Hasła nie są zgodne";
}

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (loading) return;
    const problem = validate(form);
    if (problem) {
      toast.error(problem);
      return;
    }

    setLoading(true);
    try {
      await rejestracjaService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Konto gotowe", "Możesz się zalogować");
      router.replace("/login");
    } catch (error: any) {
      toast.error(
        error?.response?.status === 409
          ? "Użytkownik o podanym adresie e-mail już istnieje"
          : "Nie udało się utworzyć konta. Spróbuj ponownie później.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Zarejestruj się"
      text="Dołącz do odkrywców górskich tras. Rejestracja zajmie chwilę."
    >
      <View className="gap-5">
        {fields.map(({ name, ...field }) => (
          <Field
            key={name}
            value={form[name]}
            onChangeText={(value) => setForm({ ...form, [name]: value })}
            {...field}
          />
        ))}
        <Button
          title="Zarejestruj się"
          onPress={handleRegister}
          loading={loading}
        />
      </View>
      <View className="flex-row flex-wrap items-center">
        <Text className="text-muted-foreground">Masz już konto? </Text>
        <Link href="/login" replace className="py-2">
          <Text className="font-sans-medium text-primary">Zaloguj się</Text>
        </Link>
      </View>
    </AuthLayout>
  );
}
