import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, ImageIcon, Images, Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Button } from "@/src/components/ui/Button";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { IconButton } from "@/src/components/ui/IconButton";
import { queryClient } from "@/src/config/queryClient";
import { trailQuery } from "@/src/hooks/queries";
import filesService from "@/src/services/file.service";
import trailsService from "@/src/services/trails.service";
import { Trails } from "@/src/types";
import { toast } from "@/src/utils/toast";

const MAX_SIZE = 5 * 1024 * 1024;

interface PhotoProps {
  trail: Trails;
  readOnly?: boolean;
}

/** Zdjęcia trasy; właściciel może je dodawać i usuwać. */
const Photo = ({ trail, readOnly = false }: PhotoProps) => {
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const photos = trail.photos ?? [];

  const reload = () =>
    queryClient.invalidateQueries({ queryKey: trailQuery(trail.id).queryKey });

  const upload = async ({
    canceled,
    assets,
  }: ImagePicker.ImagePickerResult) => {
    const asset = assets?.[0];
    if (canceled || !asset) return;
    if (asset.fileSize && asset.fileSize > MAX_SIZE) {
      toast.error("Plik jest zbyt duży", "Maksymalny rozmiar to 5 MB");
      return;
    }

    setBusy(true);
    try {
      const response = await filesService.uploadTrailImage({
        uri: asset.uri,
        name: asset.fileName || "trail_photo.jpg",
        type: asset.mimeType || "image/jpeg",
      });
      const filename = response.data?.file?.filename;
      if (!filename) throw new Error("Brak nazwy pliku w odpowiedzi");

      await trailsService.updateTrailPhotos(trail.id, [
        { image_name: filename, created_at: new Date().toISOString() },
      ]);
      await reload();
      toast.success("Zdjęcie zostało dodane");
    } catch {
      toast.error("Nie udało się dodać zdjęcia", "Spróbuj ponownie później");
    } finally {
      setBusy(false);
    }
  };

  const pickImage = async () => {
    try {
      await upload(
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        }),
      );
    } catch {
      toast.error("Nie udało się otworzyć galerii");
    }
  };

  const takePhoto = async () => {
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        toast.error("Brak dostępu do aparatu", "Włącz go w ustawieniach");
        return;
      }
      await upload(
        await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.8,
        }),
      );
    } catch {
      toast.error("Nie udało się otworzyć aparatu");
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await trailsService.deleteTrailPhoto(trail.id, toDelete);
      await reload();
      toast.success("Zdjęcie zostało usunięte");
    } catch {
      toast.error("Nie udało się usunąć zdjęcia", "Spróbuj ponownie");
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <View className="gap-4">
      {photos.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {photos.map(({ image_name }, index) => (
            <View key={image_name}>
              <Image
                source={{ uri: filesService.getTrailImgUrl(image_name) }}
                style={{ width: 220, height: 165, borderRadius: 12 }}
                contentFit="cover"
                accessibilityLabel={`Zdjęcie ${index + 1} z ${photos.length}`}
              />
              {!readOnly && (
                <IconButton
                  label={`Usuń zdjęcie ${index + 1}`}
                  icon={Trash2}
                  color="destructive"
                  className="absolute right-2 top-2 bg-card"
                  onPress={() => setToDelete(image_name)}
                />
              )}
            </View>
          ))}
        </ScrollView>
      ) : (
        <EmptyState
          icon={ImageIcon}
          title="Brak zdjęć"
          description={readOnly ? undefined : "Dodaj pierwsze zdjęcie z trasy."}
        />
      )}

      {!readOnly && (
        <View className="flex-row gap-3">
          <Button
            title="Aparat"
            icon={Camera}
            variant="outline"
            className="flex-1"
            disabled={busy}
            onPress={takePhoto}
          />
          <Button
            title="Galeria"
            icon={Images}
            variant="outline"
            className="flex-1"
            disabled={busy}
            onPress={pickImage}
          />
        </View>
      )}

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć zdjęcie?"
        loading={busy}
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
      />
    </View>
  );
};

export default Photo;
