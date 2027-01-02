import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Heading, Text } from "@/src/components/ui/Text";

const regions = [
  { name: "Tatry", photo: require("@/assets/photos/tatry.webp") },
  {
    name: "Beskid Sądecki",
    photo: require("@/assets/photos/beskid-sadecki.webp"),
  },
  {
    name: "Beskid Wyspowy",
    photo: require("@/assets/photos/beskid-wyspowy.webp"),
  },
];

/** Publiczne trasy według regionu. */
const Discover = () => {
  const router = useRouter();
  return (
    <View className="gap-3">
      <Heading className="text-xl">Odkryj regiony</Heading>
      <View className="flex-row gap-3">
        {regions.map(({ name, photo }) => (
          <Pressable
            key={name}
            accessibilityRole="link"
            onPress={() => router.push(`/region/${name}`)}
            className="flex-1 gap-2 active:opacity-70"
          >
            <Image
              source={photo}
              style={{ width: "100%", aspectRatio: 1, borderRadius: 12 }}
              contentFit="cover"
            />
            <Text className="text-center font-sans-medium text-sm">{name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default Discover;
