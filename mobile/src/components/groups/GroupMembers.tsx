import { useState } from "react";
import { Share, View } from "react-native";
import { useRouter } from "expo-router";
import { Share2, UserMinus } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Avatar } from "@/src/components/ui/Avatar";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import { useLeaveGroup, useRemoveMember } from "@/src/hooks/groups";
import { useProfile } from "@/src/hooks/queries";
import { Group, GroupMember } from "@/src/types";

/** Kod zaproszenia, lista osób i wyjście z grupy. */
const GroupMembers = ({ group }: { group: Group }) => {
  const router = useRouter();
  const { data: user } = useProfile();
  const removeMember = useRemoveMember(group.id);
  const leave = useLeaveGroup(group, user?.id);
  const [toRemove, setToRemove] = useState<GroupMember | null>(null);
  const [leaving, setLeaving] = useState(false);
  const isOwner = group.owner_id === user?.id;
  const code = `${group.code.slice(0, 4)}-${group.code.slice(4)}`;

  return (
    <Screen withHeader>
      <Card className="gap-3">
        <Text className="text-sm text-muted-foreground">Kod do grupy</Text>
        <Text
          selectable
          className="font-sans-semibold text-3xl tracking-widest"
        >
          {code}
        </Text>
        <Text className="text-sm text-muted-foreground">
          Każdy, kto ma kod, może dołączyć na ekranie „Grupy”.
        </Text>
        <Button
          title="Wyślij kod"
          icon={Share2}
          onPress={() =>
            Share.share({
              message: `Dołącz do grupy „${group.name}” w HikeUp. Kod: ${code}`,
            }).catch(console.warn)
          }
        />
      </Card>

      <View className="gap-4">
        {group.members.map((member) => (
          <View key={member.id} className="flex-row items-center gap-3">
            <Avatar name={member.name} image={member.profile_image} />
            <View className="flex-1">
              <Text className="font-sans-medium">
                {member.name}
                {member.id === user?.id && " (Ty)"}
              </Text>
              {member.id === group.owner_id && (
                <Text className="text-sm text-muted-foreground">
                  Prowadzi grupę
                </Text>
              )}
            </View>
            {isOwner && member.id !== user?.id && (
              <IconButton
                label={`Usuń z grupy: ${member.name}`}
                icon={UserMinus}
                onPress={() => setToRemove(member)}
              />
            )}
          </View>
        ))}
      </View>

      {user && (
        <Button
          title={isOwner ? "Usuń grupę" : "Opuść grupę"}
          variant="outline"
          onPress={() => setLeaving(true)}
        />
      )}

      <ConfirmDeleteModal
        visible={toRemove !== null}
        title={`Usunąć z grupy: ${toRemove?.name}?`}
        message="Kod grupy też się zmieni, żeby ta osoba nie mogła wrócić."
        loading={removeMember.isPending}
        onCancel={() => setToRemove(null)}
        onConfirm={() =>
          toRemove &&
          removeMember.mutate(toRemove.id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToRemove(null),
          })
        }
      />
      <ConfirmDeleteModal
        visible={leaving}
        title={isOwner ? "Usunąć grupę?" : "Opuścić grupę?"}
        message={
          isOwner
            ? "Wszyscy stracą wspólną trasę, rozmowę i plan. Tego nie da się cofnąć."
            : "Możesz wrócić, jeśli znasz kod grupy."
        }
        confirmLabel={isOwner ? "Usuń" : "Opuść"}
        loading={leave.isPending}
        onCancel={() => setLeaving(false)}
        onConfirm={() =>
          leave.mutate(undefined, {
            onSuccess: () => router.back(),
            onSettled: () => setLeaving(false),
          })
        }
      />
    </Screen>
  );
};

export default GroupMembers;
