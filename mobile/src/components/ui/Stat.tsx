import { Card } from "./Card";
import { Text } from "./Text";

interface StatProps {
  label: string;
  value: string | number;
  detail?: string;
}

/** Jedna liczba z podpisem. Dwie mieszczą się obok siebie. */
export const Stat = ({ label, value, detail }: StatProps) => (
  <Card className="min-w-[45%] flex-1 p-4">
    <Text className="text-sm text-muted-foreground">{label}</Text>
    <Text className="mt-1 font-sans-semibold text-2xl">{value}</Text>
    {detail && (
      <Text className="text-sm text-muted-foreground" numberOfLines={2}>
        {detail}
      </Text>
    )}
  </Card>
);
