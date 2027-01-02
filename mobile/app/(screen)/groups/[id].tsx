import { useState } from "react";
import { View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Users } from "lucide-react-native";
import GroupChat from "@/src/components/groups/GroupChat";
import GroupMembers from "@/src/components/groups/GroupMembers";
import GroupRoute from "@/src/components/groups/GroupRoute";
import GroupTasks from "@/src/components/groups/GroupTasks";
import { Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { useGroup, useGroupRoute } from "@/src/hooks/groups";
import { Group } from "@/src/types";

const MESSAGES_STEP = 50;
const MAX_MESSAGES = 1000;

const sections = [
  { value: "route", label: "Trasa" },
  { value: "chat", label: "Rozmowa" },
  { value: "plan", label: "Plan" },
  { value: "members", label: "Osoby" },
] as const;

interface GroupViewProps {
  group: Group;
  onShowOlder: () => void;
}

const GroupView = ({ group, onShowOlder }: GroupViewProps) => {
  const [section, setSection] =
    useState<(typeof sections)[number]["value"]>("route");
  const plan = useGroupRoute(group);
  const [message, setMessage] = useState("");

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: group.name }} />
      <View className="border-b border-border bg-card px-4 py-2">
        <SegmentedControl
          label="Część grupy"
          options={[...sections]}
          value={section}
          onChange={setSection}
        />
      </View>
      {section === "route" && <GroupRoute group={group} plan={plan} />}
      {section === "chat" && (
        <GroupChat
          group={group}
          content={message}
          onContentChange={setMessage}
          onShowOlder={onShowOlder}
        />
      )}
      {section === "plan" && <GroupTasks group={group} />}
      {section === "members" && <GroupMembers group={group} />}
    </View>
  );
};

export default function GroupScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [messages, setMessages] = useState(MESSAGES_STEP);
  const { data: group, isError, isGone, refetch } = useGroup(id, messages);

  if (group && !isGone) {
    return (
      <GroupView
        group={group}
        onShowOlder={() =>
          setMessages((count) => Math.min(count + MESSAGES_STEP, MAX_MESSAGES))
        }
      />
    );
  }
  return (
    <Screen withHeader>
      {isGone ? (
        <EmptyState
          icon={Users}
          title="Nie masz dostępu do tej grupy"
          description="Grupa została usunięta albo już do niej nie należysz."
        />
      ) : isError ? (
        <ErrorState title="Nie udało się wczytać grupy" onRetry={refetch} />
      ) : (
        <>
          <Skeleton className="h-12" />
          <Skeleton className="h-80" />
        </>
      )}
    </Screen>
  );
}
