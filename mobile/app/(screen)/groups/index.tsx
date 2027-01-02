import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { KeyRound, Plus, Users } from "lucide-react-native";
import GroupFormDialog from "@/src/components/groups/GroupFormDialog";
import { Badge } from "@/src/components/ui/Badge";
import { Button } from "@/src/components/ui/Button";
import { Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Heading, Text } from "@/src/components/ui/Text";
import {
  errorStatus,
  useCreateGroup,
  useGroups,
  useJoinGroup,
} from "@/src/hooks/groups";
import { useProfile } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { plural } from "@/src/utils/format";

const joinError = (error: unknown) => {
  switch (errorStatus(error)) {
    case 400:
      return "Kod ma 8 znaków. Sprawdź, czy jest cały.";
    case 404:
      return "Nie ma grupy z takim kodem.";
    case 429:
      return "Zbyt wiele prób. Spróbuj za minutę.";
    default:
      return "Nie udało się dołączyć. Spróbuj ponownie.";
  }
};

export default function GroupsScreen() {
  const router = useRouter();
  const { data: user } = useProfile();
  const { data: groups, isError, refetch } = useGroups();
  const create = useCreateGroup();
  const join = useJoinGroup();
  const [dialog, setDialog] = useState<"create" | "join" | null>(null);
  const refresh = useRefresh(refetch);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const openGroup = (id: number) =>
    router.push({ pathname: "/(screen)/groups/[id]", params: { id } });
  const close = () => {
    setDialog(null);
    create.reset();
    join.reset();
  };
  const onSuccess = ({ id }: { id: number }) => {
    close();
    openGroup(id);
  };

  return (
    <Screen withHeader {...refresh}>
      <View className="gap-3">
        <Button
          title="Nowa grupa"
          icon={Plus}
          onPress={() => setDialog("create")}
        />
        <Button
          title="Dołącz kodem"
          icon={KeyRound}
          variant="outline"
          onPress={() => setDialog("join")}
        />
      </View>

      {!!groups?.length && (
        <View className="gap-3">
          {groups.map(({ id, name, owner_id, member_count, unread }) => (
            <Pressable
              key={id}
              accessibilityRole="link"
              onPress={() => openGroup(id)}
              className="flex-row items-center gap-4 rounded-xl border border-border bg-card p-5 active:opacity-70"
            >
              <View className="flex-1">
                <Heading>{name}</Heading>
                <Text className="text-sm text-muted-foreground">
                  {plural(member_count, "osoba", "osoby", "osób")}
                  {owner_id === user?.id && ", Twoja grupa"}
                </Text>
              </View>
              <Badge count={unread} />
            </Pressable>
          ))}
        </View>
      )}
      {groups?.length === 0 && (
        <EmptyState
          icon={Users}
          title="Nie masz jeszcze żadnej grupy"
          description="Utwórz własną albo wpisz kod, który ktoś Ci podał."
        />
      )}
      {!groups &&
        (isError ? (
          <ErrorState title="Nie udało się wczytać grup" onRetry={refetch} />
        ) : (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ))}

      {/* Zamontowane dopiero po otwarciu, więc pole jest zawsze puste. */}
      {dialog === "create" && (
        <GroupFormDialog
          visible
          title="Nowa grupa"
          message="Po utworzeniu dostaniesz kod, którym zaprosisz innych."
          label="Nazwa grupy"
          placeholder="Np. Babia Góra w maju"
          maxLength={100}
          submitLabel="Utwórz"
          loading={create.isPending}
          error={
            create.isError
              ? "Nie udało się utworzyć grupy. Spróbuj ponownie."
              : undefined
          }
          onClose={close}
          onSubmit={(name) => create.mutate(name, { onSuccess })}
        />
      )}
      {dialog === "join" && (
        <GroupFormDialog
          visible
          title="Dołącz kodem"
          message="Kod dostaniesz od osoby, która jest już w grupie."
          label="Kod grupy"
          placeholder="Np. ABCD-2345"
          maxLength={20}
          autoCapitalize="characters"
          autoCorrect={false}
          submitLabel="Dołącz"
          loading={join.isPending}
          error={join.isError ? joinError(join.error) : undefined}
          onClose={close}
          onSubmit={(code) => join.mutate(code, { onSuccess })}
        />
      )}
    </Screen>
  );
}
