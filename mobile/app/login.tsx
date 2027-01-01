import { useState } from "react";
import { View } from "react-native";
import { Link, useRouter } from "expo-router";
import AuthLayout from "@/src/components/AuthLayout";
import { Button } from "@/src/components/ui/Button";
import { Field } from "@/src/components/ui/Field";
import { Text } from "@/src/components/ui/Text";
import { loginUser } from "@/src/config/api";
import { toast } from "@/src/utils/toast";

const errors: Record<number, string> = {
  401: "Nieprawidłowy e-mail lub hasło",
  429: "Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut",
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading || !email.trim() || !password) return;
    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      router.replace("/(dashboard)/home");
    } catch (error: any) {
      if (!error?.response) {
        toast.error(
          "Brak połączenia z serwerem",
          "Sprawdź internet i spróbuj ponownie",
        );
      } else {
        toast.error(
          errors[error.response.status] ??
            "Nie udało się zalogować. Spróbuj później.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Zaloguj się"
      text="Wejdź na swój profil, śledź postępy i planuj kolejne wyprawy."
    >
      <View className="gap-5">
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
        />
        <Field
          label="Hasło"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleLogin}
        />
        <Button
          title="Zaloguj się"
          onPress={handleLogin}
          loading={loading}
          disabled={!email.trim() || !password}
        />
      </View>
      <View className="flex-row flex-wrap items-center">
        <Text className="text-muted-foreground">Nie masz konta? </Text>
        <Link href="/register" replace className="py-2">
          <Text className="font-sans-medium text-primary">Zarejestruj się</Text>
        </Link>
      </View>
    </AuthLayout>
  );
}
