import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Card } from "@/src/components/ui/Card";
import { Text } from "@/src/components/ui/Text";
import { cn } from "@/src/utils/cn";
import PeakStatus from "./PeakStatus";

interface PeakListProps {
  peaks: {
    id: number;
    name: string;
    detail: string;
    visited: boolean;
    verified?: boolean;
  }[];
}

const PeakList = ({ peaks }: PeakListProps) => {
  const router = useRouter();
  return (
    <Card className="overflow-hidden p-0">
      {peaks.map(({ id, name, detail, visited, verified }, index) => (
        <Pressable
          key={id}
          accessibilityRole="link"
          onPress={() => router.push(`/(screen)/peaks/${id}`)}
          className={cn(
            "min-h-14 flex-row items-center gap-4 px-4 py-3 active:bg-accent",
            index > 0 && "border-t border-border",
          )}
        >
          <View className="flex-1">
            <Text className="font-sans-medium">{name}</Text>
            <Text className="text-sm text-muted-foreground">{detail}</Text>
          </View>
          <PeakStatus visited={visited} verified={verified} />
        </Pressable>
      ))}
    </Card>
  );
};

export default PeakList;
