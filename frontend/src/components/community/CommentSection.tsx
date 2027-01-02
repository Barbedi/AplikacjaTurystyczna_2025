import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Trash2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { CommentShared } from "@/assets/Data";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import QueryView from "@/components/panel/QueryView";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { keys, useComments } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import { useCommentLike } from "@/hooks/useLike";
import commentSharedService from "@/services/commentShared.service";
import { timeAgo } from "@/utils/format";
import CommentForm from "./CommentForm";
import LikeButton from "./LikeButton";

const FIRST_COMMENTS = 10;
const FIRST_REPLIES = 2;

interface CommentProps {
  comment: CommentShared;
  isMine: boolean;
  /** Klucz przejścia z powiadomienia, tylko przy wskazanym komentarzu. */
  visitKey?: string;
  onReply: () => void;
  onDelete: () => void;
}

const Comment = ({
  comment,
  isMine,
  visitKey,
  onReply,
  onDelete,
}: CommentProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const like = useCommentLike(comment);
  const { name, profile_image } = comment.user;

  useEffect(() => {
    if (!visitKey) return;
    ref.current?.scrollIntoView({ block: "center" });
    // Cień zamiast odstępów, żeby tło nie przesuwało sąsiednich komentarzy.
    const highlight = {
      backgroundColor: "var(--accent)",
      boxShadow: "0 0 0 6px var(--accent)",
    };
    ref.current?.animate(
      [
        highlight,
        { ...highlight, offset: 0.4 },
        {
          backgroundColor: "transparent",
          boxShadow: "0 0 0 6px transparent",
        },
      ],
      { duration: 2500, easing: "ease-out" },
    );
  }, [visitKey]);

  return (
    <div ref={ref} className="flex gap-3 rounded-sm">
      <UserAvatar
        name={name}
        image={profile_image}
        className={cn(comment.parent_id && "size-8 text-sm")}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">{name}</span>
          <span className="text-muted-foreground">
            , {timeAgo(comment.created_at)}
          </span>
        </p>
        <p className="mt-1 max-w-prose break-words whitespace-pre-line">
          {comment.content}
        </p>
        <div className="mt-1 -ml-2.5 flex items-center gap-1">
          <LikeButton
            liked={comment.liked_by_user}
            count={comment.like_count}
            disabled={like.isPending}
            onClick={() => like.mutate(!comment.liked_by_user)}
          />
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Odpowiedz: ${name}`}
            onClick={onReply}
            className="text-muted-foreground"
          >
            Odpowiedz
          </Button>
          {isMine && (
            <Button
              variant="ghost"
              size="icon-sm"
              title="Usuń komentarz"
              aria-label="Usuń komentarz"
              onClick={onDelete}
              className="ml-auto text-muted-foreground"
            >
              <Trash2 />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

interface ConversationProps {
  root: CommentShared;
  /** Od najstarszej. */
  replies: CommentShared[];
  targetId: number;
  visitKey: string;
  onDelete: (comment: CommentShared) => void;
  replyTo: CommentShared | null;
  onReply: (comment: CommentShared | null) => void;
}

/** Komentarz z odpowiedziami; dłuższa rozmowa jest na początku zwinięta. */
const Conversation = ({
  root,
  replies,
  targetId,
  visitKey,
  onDelete,
  replyTo,
  onReply,
}: ConversationProps) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const expanded =
    isOpen || replies.slice(FIRST_REPLIES).some(({ id }) => id === targetId);
  const visible = expanded ? replies : replies.slice(0, FIRST_REPLIES);

  const renderComment = (comment: CommentShared) => (
    <Comment
      key={comment.id}
      comment={comment}
      isMine={comment.user_id === user?.id}
      visitKey={comment.id === targetId ? visitKey : undefined}
      onReply={() => onReply(comment)}
      onDelete={() => onDelete(comment)}
    />
  );

  return (
    <li className="space-y-3 py-4 last:pb-0">
      {renderComment(root)}
      {(replies.length > 0 || replyTo) && (
        <div className="ml-5 space-y-3 border-l pl-4 sm:pl-8">
          {visible.map(renderComment)}
          {replies.length > visible.length && (
            <Button
              variant="link"
              size="sm"
              className="px-0"
              onClick={() => setIsOpen(true)}
            >
              Pokaż wszystkie odpowiedzi ({replies.length})
            </Button>
          )}
          {replyTo && (
            <CommentForm
              // Nowy adresat zaczyna od pustego pola.
              key={replyTo.id}
              sharedTrailId={root.shared_trail_id}
              replyTo={{
                id: replyTo.id,
                name: replyTo.user.name,
                mention: !!replyTo.parent_id,
              }}
              onCancel={() => onReply(null)}
              onDone={() => {
                onReply(null);
                // Nowa odpowiedź jest ostatnia, więc mogłaby być zwinięta.
                setIsOpen(true);
              }}
            />
          )}
        </div>
      )}
    </li>
  );
};

/** Komentarze wątku z odpowiedziami i polubieniami. */
const CommentSection = ({ sharedTrailId }: { sharedTrailId: number }) => {
  const { user } = useAuth();
  const comments = useComments(sharedTrailId);
  const { hash, key: visitKey } = useLocation();
  const targetId = Number(hash.replace("#comment-", ""));
  const [showAll, setShowAll] = useState(false);
  const [replyTo, setReplyTo] = useState<CommentShared | null>(null);
  const [toDelete, setToDelete] = useState<CommentShared | null>(null);
  const remove = useAction(
    (id: number) => commentSharedService.deleteComment(id),
    {
      success: "Komentarz usunięty",
      error: "Nie udało się usunąć komentarza",
      invalidate: [keys.community],
    },
  );

  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <h2 className="font-lora text-xl font-semibold">
        Komentarze{comments.data && ` (${comments.data.length})`}
      </h2>
      <div className="flex gap-3">
        <UserAvatar name={user?.name} image={user?.profile_image} />
        <CommentForm sharedTrailId={sharedTrailId} />
      </div>
      <QueryView
        query={comments}
        empty={
          <p className="text-muted-foreground">
            Nie ma jeszcze komentarzy. Napisz pierwszy.
          </p>
        }
      >
        {(list) => {
          const roots = list.filter(({ parent_id }) => !parent_id);
          const target = list.find(({ id }) => id === targetId);
          const targetRootId = target?.parent_id ?? target?.id;
          const visible =
            showAll ||
            roots.slice(FIRST_COMMENTS).some(({ id }) => id === targetRootId)
              ? roots
              : roots.slice(0, FIRST_COMMENTS);
          return (
            <>
              <ul className="divide-y">
                {visible.map((root) => (
                  <Conversation
                    key={root.id}
                    root={root}
                    targetId={targetId}
                    visitKey={visitKey}
                    // Serwer oddaje najnowsze na początku, a rozmowę czyta się od najstarszych.
                    replies={list
                      .filter(({ parent_id }) => parent_id === root.id)
                      .reverse()}
                    replyTo={
                      replyTo && (replyTo.parent_id ?? replyTo.id) === root.id
                        ? replyTo
                        : null
                    }
                    onReply={setReplyTo}
                    onDelete={setToDelete}
                  />
                ))}
              </ul>
              {roots.length > visible.length && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowAll(true)}
                >
                  Pokaż wszystkie komentarze ({roots.length})
                </Button>
              )}
            </>
          );
        }}
      </QueryView>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        title="Usunąć komentarz?"
        description={
          comments.data?.some(({ parent_id }) => parent_id === toDelete?.id)
            ? "Znikną też odpowiedzi na ten komentarz."
            : "Tego nie da się cofnąć."
        }
        confirmLabel="Usuń komentarz"
        destructive
      />
    </section>
  );
};

export default CommentSection;
