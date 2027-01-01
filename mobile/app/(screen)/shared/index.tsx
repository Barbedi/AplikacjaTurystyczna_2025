import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { MessageCircle, Plus, Route, Trash2, Users } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import LikeButton from "@/src/components/shared/LikeButton";
import { Avatar } from "@/src/components/ui/Avatar";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import {
  useDeleteThread,
  useProfile,
  useThreads,
  useToggleThreadLike,
} from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { useTheme } from "@/src/theme";
import { Thread } from "@/src/types";
import { timeAgo } from "@/src/utils/format";

interface ThreadCardProps {
  thread: Thread;
  /** Tylko przy własnym wątku. */
  onDelete?: () => void;
}

const ThreadCard = ({ thread, onDelete }: ThreadCardProps) => {
  const router = useRouter();
  const { colors } = useTheme();
  const toggleLike = useToggleThreadLike(thread.shared_id);
  const open = () => router.push(`/(screen)/shared/${thread.shared_id}`);

  return (
    <Card className="gap-1 pb-1">
      {/* Przyciski są obok odnośnika, nie w nim: inaczej czytnik je pomija. */}
      <Pressable
        accessibilityRole="link"
        onPress={open}
        className="gap-3 active:opacity-70"
      >
        <View className="flex-row items-center gap-3">
          <Avatar name={thread.user_name} image={thread.user_profile_image} />
          <View className="flex-1">
            <Text className="font-sans-medium">{thread.user_name}</Text>
            <Text className="text-sm text-muted-foreground">
              {timeAgo(thread.created_at)}
            </Text>
          </View>
        </View>
        {thread.shared_description && (
          <Text numberOfLines={6}>{thread.shared_description}</Text>
        )}
        {thread.trail_name && (
          <View className="flex-row items-center gap-3 rounded-lg bg-muted px-4 py-3">
            <Route size={18} color={colors.primary} />
            <Text className="flex-1 font-sans-medium">{thread.trail_name}</Text>
          </View>
        )}
      </Pressable>
      <View className="flex-row items-center gap-5">
        <LikeButton
          liked={thread.liked_by_user}
          count={thread.like_count}
          disabled={toggleLike.isPending}
          onPress={() => toggleLike.mutate(!thread.liked_by_user)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Komentarze: ${thread.comment_count}`}
          onPress={open}
          className="min-h-11 min-w-11 flex-row items-center gap-2 active:opacity-60"
        >
          <MessageCircle size={20} color={colors["muted-foreground"]} />
          <Text className="text-sm text-muted-foreground">
            {thread.comment_count}
          </Text>
        </Pressable>
        {onDelete && (
          <IconButton
            label="Usuń wątek"
            icon={Trash2}
            className="ml-auto"
            onPress={onDelete}
          />
        )}
      </View>
    </Card>
  );
};

export default function CommunityScreen() {
  const router = useRouter();
  const { data: user } = useProfile();
  const { data: threads, isError, refetch } = useThreads();
  const deleteThread = useDeleteThread();
  const [toDelete, setToDelete] = useState<Thread | null>(null);
  const refresh = useRefresh(refetch);

  return (
    <Screen withHeader {...refresh}>
      <Button
        title="Nowy wątek"
        icon={Plus}
        onPress={() => router.push("/(screen)/shared/new")}
      />

      {threads?.map((thread) => (
        <ThreadCard
          key={thread.shared_id}
          thread={thread}
          onDelete={
            thread.user_id === user?.id ? () => setToDelete(thread) : undefined
          }
        />
      ))}

      {threads?.length === 0 && (
        <EmptyState
          icon={Users}
          title="Nie ma jeszcze żadnych wątków"
          description="Zapytaj o szlak albo pochwal się swoją trasą."
        />
      )}
      {!threads &&
        (isError ? (
          <ErrorState
            title="Nie udało się wczytać społeczności"
            onRetry={refetch}
          />
        ) : (
          <>
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </>
        ))}

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć wątek?"
        message={`Znikną też jego komentarze i polubienia.${
          toDelete?.trail_id ? " Trasa zostanie w „Moich trasach”." : ""
        }`}
        loading={deleteThread.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteThread.mutate(toDelete.shared_id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </Screen>
  );
}
