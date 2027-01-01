import { View } from "react-native";
import { Image } from "expo-image";
import filesService from "@/src/services/file.service";
import { Text } from "./Text";

interface AvatarProps {
  name?: string | null;
  image?: string | null;
  size?: number;
}

/** Zdjęcie profilowe albo pierwsza litera imienia. Ozdobny, więc bez opisu. */
export const Avatar = ({ name, image, size = 40 }: AvatarProps) => (
  <View
    accessible={false}
    className="items-center justify-center overflow-hidden rounded-full border border-border bg-secondary"
    style={{ width: size, height: size }}
  >
    {image ? (
      <Image
        source={{ uri: filesService.getImgUrl(image) }}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
      />
    ) : (
      <Text
        className="font-sans-semibold text-secondary-foreground"
        style={{ fontSize: size * 0.4, lineHeight: size * 0.55 }}
      >
        {name?.trim().charAt(0).toUpperCase() || "?"}
      </Text>
    )}
  </View>
);
