import * as ImagePicker from "expo-image-picker";
import { UploadableFile } from "../services/file.service";
import { toast } from "./toast";

const MAX_SIZE = 5 * 1024 * 1024; // tyle przyjmuje serwer

/** Zdjęcie z aparatu lub galerii; `null` po rezygnacji albo błędzie. */
export async function pickImage(
  source: "camera" | "library",
  aspect: [number, number] = [4, 3],
): Promise<UploadableFile | null> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect,
    quality: 0.8,
  };
  try {
    if (source === "camera") {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        toast.error("Brak dostępu do aparatu", "Włącz go w ustawieniach");
        return null;
      }
    }
    const { canceled, assets } =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    if (canceled) return null;

    const { uri, fileName, mimeType, fileSize } = assets[0];
    if ((fileSize ?? 0) > MAX_SIZE) {
      toast.error("Plik jest zbyt duży", "Maksymalny rozmiar to 5 MB");
      return null;
    }
    return {
      uri,
      name: fileName || "photo.jpg",
      type: mimeType || "image/jpeg",
    };
  } catch {
    toast.error(
      source === "camera"
        ? "Nie udało się otworzyć aparatu"
        : "Nie udało się otworzyć galerii",
    );
    return null;
  }
}
