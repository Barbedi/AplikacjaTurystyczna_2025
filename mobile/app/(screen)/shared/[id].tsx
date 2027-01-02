import { useRef } from "react";
import { HostInstance, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import CommentSection from "@/src/components/shared/CommentSection";
import LikeButton from "@/src/components/shared/LikeButton";
import TrailCard from "@/src/components/trail/TrailCard";
import { Avatar } from "@/src/components/ui/Avatar";
import { Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import {
  useComments,
  useThread,
  useToggleThreadLike,
  useTrail,
} from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { timeAgo } from "@/src/utils/format";

const ThreadTrail = ({ trailId }: { trailId: number }) => {
  const { data: trail, isError, refetch } = useTrail(trailId);
  if (trail) return <TrailCard trail={trail} />;
  return isError ? (
    <ErrorState title="Nie udało się wczytać trasy" onRetry={refetch} />
  ) : (
    <Skeleton className="h-40" />
  );
};

export default function ThreadScreen() {
  const params = useLocalSearchParams<{ id: string; comment?: string }>();
  const id = Number(params.id);
  const target = useRef<HostInstance>(null);
  const { data: thread, isError, refetch } = useThread(id);
  const comments = useComments(id);
  const toggleLike = useToggleThreadLike(id);
  const refresh = useRefresh(() =>
    Promise.all([refetch(), comments.refetch()]),
  );

  if (!thread) {
    return (
      <Screen withHeader>
        {isError ? (
          <ErrorState title="Nie udało się wczytać wątku" onRetry={refetch} />
        ) : (
          <>
            <Skeleton className="h-16" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </>
        )}
      </Screen>
    );
  }

  return (
    <Screen withHeader scrollTarget={target} {...refresh}>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <Avatar
            name={thread.user_name}
            image={thread.user_profile_image}
            size={48}
          />
          <View className="flex-1">
            <Text className="font-sans-medium">{thread.user_name}</Text>
            <Text className="text-sm text-muted-foreground">
              {timeAgo(thread.created_at)}
            </Text>
          </View>
        </View>
        {thread.shared_description && <Text>{thread.shared_description}</Text>}
        {thread.trail_id && <ThreadTrail trailId={thread.trail_id} />}
        <LikeButton
          liked={thread.liked_by_user}
          count={thread.like_count}
          disabled={toggleLike.isPending}
          onPress={() => toggleLike.mutate(!thread.liked_by_user)}
        />
      </View>

      <CommentSection
        sharedTrailId={id}
        targetId={Number(params.comment)}
        targetRef={target}
      />
    </Screen>
  );
}
