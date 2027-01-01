import { useState } from "react";
import { Pressable, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Avatar } from "@/src/components/ui/Avatar";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { IconButton } from "@/src/components/ui/IconButton";
import { Heading, Text } from "@/src/components/ui/Text";
import {
  useComments,
  useDeleteComment,
  useProfile,
  useToggleCommentLike,
} from "@/src/hooks/queries";
import { CommentShared } from "@/src/types";
import { timeAgo } from "@/src/utils/format";
import CommentForm from "./CommentForm";
import LikeButton from "./LikeButton";

const FIRST_COMMENTS = 10;
const FIRST_REPLIES = 2;

interface CommentProps {
  comment: CommentShared;
  isMine: boolean;
  onReply: () => void;
  onDelete: () => void;
}

const Comment = ({ comment, isMine, onReply, onDelete }: CommentProps) => {
  const toggleLike = useToggleCommentLike(comment.shared_trail_id);
  const name = comment.user.name;

  return (
    <View className="flex-row gap-3">
      <Avatar
        name={name}
        image={comment.user.profile_image}
        size={comment.parent_id ? 28 : 36}
      />
      <View className="flex-1">
        <View className="flex-row flex-wrap items-baseline gap-x-2">
          <Text className="font-sans-medium">{name}</Text>
          <Text className="text-sm text-muted-foreground">
            {timeAgo(comment.created_at)}
          </Text>
        </View>
        <Text>{comment.content}</Text>
        <View className="flex-row items-center gap-4">
          <LikeButton
            liked={comment.liked_by_user}
            count={comment.like_count}
            disabled={toggleLike.isPending}
            onPress={() =>
              toggleLike.mutate({
                id: comment.id,
                like: !comment.liked_by_user,
              })
            }
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Odpowiedz: ${name}`}
            onPress={onReply}
            className="min-h-11 justify-center active:opacity-60"
          >
            <Text className="font-sans-medium text-sm text-muted-foreground">
              Odpowiedz
            </Text>
          </Pressable>
          {isMine && (
            <IconButton
              label="Usuń komentarz"
              icon={Trash2}
              className="ml-auto"
              onPress={onDelete}
            />
          )}
        </View>
      </View>
    </View>
  );
};

/** Komentarze wątku z odpowiedziami i polubieniami. */
const CommentSection = ({ sharedTrailId }: { sharedTrailId: number }) => {
  const { data: user } = useProfile();
  const { data: comments, isError, refetch } = useComments(sharedTrailId);
  const deleteComment = useDeleteComment(sharedTrailId);
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState<number[]>([]);
  const [replyTo, setReplyTo] = useState<CommentShared | null>(null);
  const [toDelete, setToDelete] = useState<CommentShared | null>(null);

  const roots = comments?.filter(({ parent_id }) => !parent_id) ?? [];
  const visibleRoots = showAll ? roots : roots.slice(0, FIRST_COMMENTS);

  const renderComment = (comment: CommentShared) => (
    <Comment
      key={comment.id}
      comment={comment}
      isMine={comment.user_id === user?.id}
      onReply={() => setReplyTo(comment)}
      onDelete={() => setToDelete(comment)}
    />
  );

  return (
    <View className="gap-4">
      <Heading className="text-xl">
        Komentarze{comments ? ` (${comments.length})` : ""}
      </Heading>
      <CommentForm sharedTrailId={sharedTrailId} />

      {visibleRoots.map((root) => {
        // Serwer oddaje najnowsze na początku, a rozmowę czyta się od najstarszych.
        const replies = comments!
          .filter(({ parent_id }) => parent_id === root.id)
          .reverse();
        const isExpanded = expanded.includes(root.id);
        const visibleReplies = isExpanded
          ? replies
          : replies.slice(0, FIRST_REPLIES);
        const isReplying =
          replyTo?.id === root.id || replyTo?.parent_id === root.id;

        return (
          <Card key={root.id} className="gap-3">
            {renderComment(root)}
            {(replies.length > 0 || isReplying) && (
              <View className="ml-4 gap-3 border-l border-border pl-4">
                {visibleReplies.map(renderComment)}
                {replies.length > visibleReplies.length && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setExpanded([...expanded, root.id])}
                    className="min-h-11 justify-center active:opacity-60"
                  >
                    <Text className="font-sans-medium text-sm text-primary">
                      Pokaż wszystkie odpowiedzi ({replies.length})
                    </Text>
                  </Pressable>
                )}
                {isReplying && (
                  <CommentForm
                    // Nowy adresat zaczyna od pustego pola.
                    key={replyTo.id}
                    sharedTrailId={sharedTrailId}
                    replyTo={{
                      id: replyTo.id,
                      name: replyTo.user.name,
                      mention: !!replyTo.parent_id,
                    }}
                    onDone={() => {
                      setReplyTo(null);
                      // Nowa odpowiedź jest ostatnia, więc mogłaby być zwinięta.
                      setExpanded([...expanded, root.id]);
                    }}
                  />
                )}
              </View>
            )}
          </Card>
        );
      })}

      {roots.length > visibleRoots.length && (
        <Button
          title={`Pokaż wszystkie komentarze (${roots.length})`}
          variant="outline"
          onPress={() => setShowAll(true)}
        />
      )}
      {comments?.length === 0 && (
        <Text className="text-muted-foreground">
          Nie ma jeszcze komentarzy. Napisz pierwszy.
        </Text>
      )}
      {!comments &&
        (isError ? (
          <ErrorState
            title="Nie udało się wczytać komentarzy"
            onRetry={refetch}
          />
        ) : (
          <Skeleton className="h-24" />
        ))}

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć komentarz?"
        message={
          comments?.some(({ parent_id }) => parent_id === toDelete?.id)
            ? "Znikną też odpowiedzi na ten komentarz."
            : undefined
        }
        loading={deleteComment.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteComment.mutate(toDelete.id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </View>
  );
};

export default CommentSection;
