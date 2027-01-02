import { useState } from "react";
import { Alert, View } from "react-native";
import { useRouter } from "expo-router";
import { Camera, LogOut } from "lucide-react-native";
import { Avatar } from "@/src/components/ui/Avatar";
import { Button } from "@/src/components/ui/Button";
import { Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Field } from "@/src/components/ui/Field";
import { Screen } from "@/src/components/ui/Screen";
import { Select } from "@/src/components/ui/Select";
import { Heading, Text } from "@/src/components/ui/Text";
import { logoutUser } from "@/src/config/api";
import { queryClient } from "@/src/config/queryClient";
import { useProfile } from "@/src/hooks/queries";
import { finishBeforeLogout } from "@/src/hooks/useRouteRecorder";
import filesService from "@/src/services/file.service";
import usersService from "@/src/services/user.service";
import { Users } from "@/src/types";
import { pickImage } from "@/src/utils/pickImage";
import { toast } from "@/src/utils/toast";

const experienceLevels = [
  { value: "beginner", label: "Początkujący" },
  { value: "intermediate", label: "Średniozaawansowany" },
  { value: "advanced", label: "Zaawansowany" },
  { value: "expert", label: "Ekspert" },
  { value: "pro", label: "Profesjonalista" },
];

const fitnessLevels = [
  { value: "beginner", label: "Brak aktywności" },
  { value: "intermediate", label: "1–2 razy w tygodniu" },
  { value: "advanced", label: "3–4 razy w tygodniu" },
  { value: "expert", label: "5–6 razy w tygodniu" },
  { value: "pro", label: "Codziennie" },
];

const reloadProfile = () =>
  queryClient.invalidateQueries({ queryKey: ["profile"] });

const ProfileForm = ({ user }: { user: Users & { id: number } }) => {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [experience, setExperience] = useState(user.level_of_experience ?? "");
  const [fitness, setFitness] = useState(user.fitness_level ?? "");
  const [busy, setBusy] = useState<"photo" | "save" | "logout" | null>(null);

  const changed =
    name.trim() !== user.name ||
    experience !== (user.level_of_experience ?? "") ||
    fitness !== (user.fitness_level ?? "");

  const changePhoto = async (source: "camera" | "library") => {
    const file = await pickImage(source, [1, 1]);
    if (!file) return;
    setBusy("photo");
    try {
      const response = await filesService.uploadProfile(file);
      const filename = response.data.file?.filename;
      if (!filename) throw new Error("Brak nazwy pliku w odpowiedzi");
      await usersService.updateImg(user.id, filename);
      await reloadProfile();
      queryClient.invalidateQueries({ queryKey: ["community"] });
      toast.success("Zdjęcie profilowe zostało zmienione");
    } catch {
      toast.error("Nie udało się zmienić zdjęcia", "Spróbuj ponownie później");
    } finally {
      setBusy(null);
    }
  };

  const askForPhoto = () =>
    Alert.alert("Zmień zdjęcie profilowe", undefined, [
      { text: "Zrób zdjęcie", onPress: () => changePhoto("camera") },
      { text: "Wybierz z galerii", onPress: () => changePhoto("library") },
      { text: "Anuluj", style: "cancel" },
    ]);

  const save = async () => {
    setBusy("save");
    try {
      await usersService.update(user.id, {
        email: user.email,
        name: name.trim(),
        level_of_experience: experience,
        fitness_level: fitness,
      });
      await reloadProfile();
      toast.success("Profil został zapisany");
    } catch {
      toast.error("Nie udało się zapisać profilu", "Spróbuj ponownie");
    } finally {
      setBusy(null);
    }
  };

  const logout = async () => {
    setBusy("logout");
    try {
      if (await finishBeforeLogout()) {
        toast.info(
          "Nagrywanie zostało zakończone",
          "Trasę znajdziesz w „Moich aktywnościach”.",
        );
      }
    } catch (error) {
      console.warn("Nie udało się zakończyć nagrywania:", error);
      toast.error("Nie udało się zakończyć nagrywania", "Spróbuj ponownie");
      setBusy(null);
      return;
    }
    // Telefon zapomina sesję także bez zasięgu, więc zawsze wracamy do logowania.
    await logoutUser().catch((error) =>
      console.warn("Serwer nie potwierdził wylogowania:", error),
    );
    router.replace("/login");
  };

  return (
    <>
      <View className="items-center gap-4">
        <Avatar name={user.name} image={user.profile_image} size={112} />
        <View className="items-center">
          <Heading className="text-2xl">{user.name}</Heading>
          <Text className="text-muted-foreground">{user.email}</Text>
        </View>
        <Button
          title="Zmień zdjęcie"
          icon={Camera}
          variant="outline"
          disabled={busy !== null}
          loading={busy === "photo"}
          onPress={askForPhoto}
        />
      </View>

      <View className="gap-4">
        <Field
          label="Imię i nazwisko"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChangeText={setName}
        />
        <Select
          label="Doświadczenie w górach"
          options={experienceLevels}
          value={experience}
          onChange={setExperience}
        />
        <Select
          label="Aktywność fizyczna"
          options={fitnessLevels}
          value={fitness}
          onChange={setFitness}
        />
        <Text className="text-sm text-muted-foreground">
          Na tej podstawie dobieramy proponowane trasy.
        </Text>
        <Button
          title="Zapisz zmiany"
          disabled={!changed || !name.trim() || busy !== null}
          loading={busy === "save"}
          onPress={save}
        />
      </View>

      <Button
        title="Wyloguj się"
        icon={LogOut}
        variant="outline"
        disabled={busy !== null}
        loading={busy === "logout"}
        onPress={logout}
      />
    </>
  );
};

export default function ProfileScreen() {
  const { data: user, isError, refetch } = useProfile();
  return (
    <Screen withHeader>
      {user ? (
        <ProfileForm user={user} />
      ) : isError ? (
        <ErrorState title="Nie udało się wczytać profilu" onRetry={refetch} />
      ) : (
        <>
          <Skeleton className="h-56" />
          <Skeleton className="h-72" />
        </>
      )}
    </Screen>
  );
}
