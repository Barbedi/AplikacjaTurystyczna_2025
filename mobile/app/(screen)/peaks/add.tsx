import { useState } from "react";
import { Pressable, View } from "react-native";
import { isAxiosError } from "axios";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Images, X } from "lucide-react-native";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { Field } from "@/src/components/ui/Field";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Select } from "@/src/components/ui/Select";
import { Text } from "@/src/components/ui/Text";
import { queryClient } from "@/src/config/queryClient";
import {
  useAllPeaks,
  usePeak,
  usePeakSearch,
  useProfile,
} from "@/src/hooks/queries";
import filesService from "@/src/services/file.service";
import peaksService from "@/src/services/peaks.service";
import userpeaksService from "@/src/services/userpeaks.service";
import { Peaks } from "@/src/types";
import { cn } from "@/src/utils/cn";
import { toast } from "@/src/utils/toast";

const MAX_SIZE = 5 * 1024 * 1024;

/** Polska klawiatura wpisuje przecinek zamiast kropki. */
const toNumber = (text: string) =>
  text.trim() ? Number(text.trim().replace(",", ".")) : NaN;

const between = (value: number, min: number, max: number) =>
  value >= min && value <= max;

export default function AddPeakScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ peakId?: string }>();
  const { data: user } = useProfile();
  const { data: preselected } = usePeak(Number(params.peakId ?? 0));
  const { data: allPeaks } = useAllPeaks();

  const [name, setName] = useState("");
  // undefined: nic jeszcze nie wybrano, null: wybór z adresu został usunięty
  const [picked, setPicked] = useState<Peaks | null>();
  const [isNew, setIsNew] = useState(false);
  const [elevation, setElevation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [region, setRegion] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);

  const peak = picked === undefined ? preselected : picked;
  const search = usePeakSearch(name);
  const searched = name.trim().length >= 2;
  const results = searched ? (search.data ?? []).slice(0, 6) : [];
  const regions = [
    ...new Set((allPeaks ?? []).map((item) => item.region).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b, "pl"));

  const pickPhoto = async () => {
    try {
      const { canceled, assets } = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (canceled) return;
      if ((assets[0].fileSize ?? 0) > MAX_SIZE) {
        toast.error("Plik jest zbyt duży", "Maksymalny rozmiar to 5 MB");
        return;
      }
      setPhoto(assets[0]);
    } catch {
      toast.error("Nie udało się otworzyć galerii");
    }
  };

  const newPeak = {
    name: name.trim(),
    elevation: toNumber(elevation),
    latitude: toNumber(latitude),
    longitude: toNumber(longitude),
    region,
  };

  const findMistake = () => {
    if (peak) return null;
    if (!isNew) return "Wybierz szczyt z listy";
    if (!newPeak.name) return "Podaj nazwę szczytu";
    if (!between(newPeak.elevation, 1, 9000))
      return "Wysokość podaj w metrach, np. 2499";
    if (!between(newPeak.latitude, -90, 90))
      return "Popraw szerokość geograficzną, np. 49.1795";
    if (!between(newPeak.longitude, -180, 180))
      return "Popraw długość geograficzną, np. 20.0881";
    if (!region) return "Wybierz region";
    return null;
  };

  const save = async () => {
    const mistake = findMistake();
    if (mistake) {
      toast.error(mistake);
      return;
    }
    if (!user) {
      toast.error("Nie udało się wczytać profilu", "Sprawdź połączenie");
      return;
    }

    setSaving(true);
    try {
      // Zdjęcie najpierw: gdy się nie wyśle, nic nie zostaje zapisane.
      let photoName = "";
      if (photo) {
        const response = await filesService.uploadPeakImage({
          uri: photo.uri,
          name: photo.fileName || "peak.jpg",
          type: photo.mimeType || "image/jpeg",
        });
        photoName = response.data?.file?.filename;
        if (!photoName) throw new Error("Brak nazwy pliku w odpowiedzi");
      }

      let target = peak;
      if (!target) {
        target = (await peaksService.create(newPeak)).data.data as Peaks;
        // Ponowna próba po błędzie nie utworzy szczytu drugi raz.
        setPicked(target);
      }
      await userpeaksService.addPeakUsers(
        target.id,
        user.id,
        description.trim(),
        photoName,
      );

      queryClient.invalidateQueries({ queryKey: ["peaks"] });
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
      toast.success("Szczyt został dodany", "Gratulacje!");
      router.back();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        toast.info("Masz już ten szczyt na liście");
      } else {
        toast.error("Nie udało się dodać szczytu", "Spróbuj ponownie");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen withHeader>
      {peak ? (
        <Card className="flex-row items-center gap-3 py-3 pr-3">
          <View className="flex-1">
            <Text className="font-sans-medium">{peak.name}</Text>
            <Text className="text-sm text-muted-foreground">
              {[`${peak.elevation} m`, peak.region].filter(Boolean).join(" · ")}
            </Text>
          </View>
          <IconButton
            label="Wybierz inny szczyt"
            icon={X}
            onPress={() => {
              setPicked(null);
              setIsNew(false);
            }}
          />
        </Card>
      ) : (
        <View className="gap-3">
          <Field
            label="Nazwa szczytu"
            placeholder="Np. Rysy"
            autoCorrect={false}
            maxLength={100}
            value={name}
            onChangeText={setName}
          />
          {!isNew && results.length > 0 && (
            <Card className="overflow-hidden p-0">
              {results.map((result, index) => (
                <Pressable
                  key={result.id}
                  accessibilityRole="button"
                  onPress={() => setPicked(result)}
                  className={cn(
                    "min-h-12 flex-row items-center gap-4 px-4 py-3 active:bg-accent",
                    index > 0 && "border-t border-border",
                  )}
                >
                  <View className="flex-1">
                    <Text className="font-sans-medium">{result.name}</Text>
                    <Text className="text-sm text-muted-foreground">
                      {result.region || "Nieznany region"}
                    </Text>
                  </View>
                  <Text>{result.elevation} m</Text>
                </Pressable>
              ))}
            </Card>
          )}
          {!isNew && searched && search.isError && (
            <Text className="text-sm text-destructive">
              Nie udało się wyszukać szczytów. Sprawdź połączenie.
            </Text>
          )}
          {!isNew && searched && search.isSuccess && (
            <Button
              title="Nie ma go na liście? Dodaj nowy"
              variant="outline"
              onPress={() => setIsNew(true)}
            />
          )}
          {isNew && (
            <>
              <Field
                label="Wysokość (m n.p.m.)"
                placeholder="2499"
                keyboardType="number-pad"
                value={elevation}
                onChangeText={setElevation}
              />
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Field
                    label="Szerokość"
                    placeholder="49.1795"
                    keyboardType="decimal-pad"
                    value={latitude}
                    onChangeText={setLatitude}
                  />
                </View>
                <View className="flex-1">
                  <Field
                    label="Długość"
                    placeholder="20.0881"
                    keyboardType="decimal-pad"
                    value={longitude}
                    onChangeText={setLongitude}
                  />
                </View>
              </View>
              <Select
                label="Region"
                placeholder="Wybierz region"
                options={regions.map((value) => ({ value, label: value }))}
                value={region}
                onChange={setRegion}
              />
              <Button
                title="Wróć do wyszukiwania"
                variant="outline"
                onPress={() => setIsNew(false)}
              />
            </>
          )}
        </View>
      )}

      <Field
        label="Notatka (opcjonalnie)"
        placeholder="Jak było na szczycie?"
        multiline
        maxLength={2000}
        value={description}
        onChangeText={setDescription}
      />

      <View className="gap-3">
        {photo && (
          <View>
            <Image
              source={{ uri: photo.uri }}
              style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 12 }}
              contentFit="cover"
              accessibilityLabel="Wybrane zdjęcie"
            />
            <IconButton
              label="Usuń zdjęcie"
              icon={X}
              color="foreground"
              className="absolute right-2 top-2 bg-card"
              onPress={() => setPhoto(null)}
            />
          </View>
        )}
        <Button
          title={photo ? "Zmień zdjęcie" : "Dodaj zdjęcie"}
          icon={Images}
          variant="outline"
          onPress={pickPhoto}
        />
      </View>

      <Button title="Zapisz szczyt" loading={saving} onPress={save} />
    </Screen>
  );
}
