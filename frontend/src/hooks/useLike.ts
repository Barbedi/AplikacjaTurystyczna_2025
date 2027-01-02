import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CommentShared, Thread } from "@/assets/Data";
import commentSharedService from "@/services/commentShared.service";
import likeTrailService from "@/services/LikeTrail.service";
import { keys } from "./queries";

const withLike = <T extends { liked_by_user: boolean; like_count: number }>(
  item: T,
  like: boolean,
): T =>
  item.liked_by_user === like
    ? item
    : {
        ...item,
        liked_by_user: like,
        like_count: item.like_count + (like ? 1 : -1),
      };

/** Serce zmienia się od razu, a potem i tak pobieramy stan z serwera. */
const useLike = (
  queryKey: QueryKey,
  save: (like: boolean) => Promise<unknown>,
  show: (like: boolean) => void,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: save,
    onMutate: async (like) => {
      await queryClient.cancelQueries({ queryKey });
      show(like);
    },
    onError: (_, like) => {
      show(!like);
      toast.error("Nie udało się zmienić polubienia");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: keys.activities });
      return queryClient.invalidateQueries({ queryKey });
    },
  });
};

export const useThreadLike = (id: number) => {
  const queryClient = useQueryClient();
  return useLike(
    keys.community,
    (like) =>
      like ? likeTrailService.likeTrail(id) : likeTrailService.unlikeTrail(id),
    (like) => {
      queryClient.setQueryData<Thread[]>(
        [...keys.community, "list"],
        (threads) =>
          threads?.map((thread) =>
            thread.shared_id === id ? withLike(thread, like) : thread,
          ),
      );
      queryClient.setQueryData<Thread>(
        [...keys.community, "detail", id],
        (thread) => thread && withLike(thread, like),
      );
    },
  );
};

export const useCommentLike = ({ id, shared_trail_id }: CommentShared) => {
  const queryClient = useQueryClient();
  const queryKey = [...keys.community, "comments", shared_trail_id];
  return useLike(
    queryKey,
    (like) =>
      like
        ? commentSharedService.likeComment(id)
        : commentSharedService.unlikeComment(id),
    (like) =>
      queryClient.setQueryData<CommentShared[]>(queryKey, (comments) =>
        comments?.map((comment) =>
          comment.id === id ? withLike(comment, like) : comment,
        ),
      ),
  );
};
