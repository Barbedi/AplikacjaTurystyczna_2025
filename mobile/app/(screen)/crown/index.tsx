import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import CrownProgress from "@/src/components/home/CrownProgress";
import { Card } from "@/src/components/ui/Card";
import { Screen } from "@/src/components/ui/Screen";
import { Heading, Text } from "@/src/components/ui/Text";
import { useStatistics } from "@/src/hooks/queries";

const photo = { width: "100%", height: 160 } as const;

const crowns = [
  {
    name: "polish",
    statistic: "kgp",
    title: "Korona Gór Polski",
    description: "Najwyższe szczyty 28 pasm górskich w Polsce.",
    image: require("@/assets/photos/korona-polska.jpg"),
  },
  {
    name: "sadecki",
    statistic: "kbs",
    title: "Korona Beskidu Sądeckiego",
    description: "Najważniejsze szczyty Beskidu Sądeckiego.",
    image: require("@/assets/photos/korona-beskid-sadecki.jpg"),
  },
] as const;

export default function CrownsScreen() {
  const router = useRouter();
  const { data: statistics } = useStatistics();

  return (
    <Screen withHeader>
      {crowns.map(({ name, statistic, title, description, image }) => (
        <Pressable
          key={name}
          accessibilityRole="link"
          accessibilityLabel={title}
          onPress={() => router.push(`/(screen)/crown/${name}`)}
          className="active:opacity-70"
        >
          <Card className="overflow-hidden p-0">
            <Image source={image} style={photo} contentFit="cover" />
            <View className="gap-3 p-5">
              <View className="gap-1">
                <Heading>{title}</Heading>
                <Text className="text-sm text-muted-foreground">
                  {description}
                </Text>
              </View>
              <CrownProgress
                title="Potwierdzone szczyty"
                crown={statistics?.crowns[statistic]}
              />
            </View>
          </Card>
        </Pressable>
      ))}
      <Card className="overflow-hidden p-0 opacity-60">
        <Image
          source={require("@/assets/photos/korona-beskid-wyspowy.jpg")}
          style={photo}
          contentFit="cover"
        />
        <View className="gap-1 p-5">
          <Heading>Korona Beskidu Wyspowego</Heading>
          <Text className="text-sm text-muted-foreground">Już wkrótce</Text>
        </View>
      </Card>
    </Screen>
  );
}
