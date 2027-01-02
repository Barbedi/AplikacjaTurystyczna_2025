import { MessageCircle, Route, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Thread } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import { useThreadLike } from "@/hooks/useLike";
import LikeButton from "./LikeButton";
import ThreadAuthor from "./ThreadAuthor";

interface ThreadCardProps {
  thread: Thread;
  /** Tylko przy własnym wątku. */
  onDelete?: () => void;
}

/** Wątek na liście; cała karta prowadzi do rozmowy. */
const ThreadCard = ({ thread, onDelete }: ThreadCardProps) => {
  const like = useThreadLike(thread.shared_id);
  const path = `/dashboard/community-trails/${thread.shared_id}`;

  return (
    <article className="relative space-y-3 rounded-xl border bg-card p-5 pb-3 transition-colors hover:border-ring">
      <ThreadAuthor thread={thread}>
        <h2 className="font-medium break-words">
          <Link
            to={path}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <span className="sr-only">Wątek: </span>
            {thread.user_name}
          </Link>
        </h2>
      </ThreadAuthor>
      {thread.shared_description && (
        <p className="line-clamp-6 max-w-prose break-words whitespace-pre-line">
          {thread.shared_description}
        </p>
      )}
      {thread.trail_name && (
        <p className="flex items-center gap-3 rounded-lg bg-muted px-4 py-3 font-medium">
          <Route className="size-4 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 break-words">{thread.trail_name}</span>
        </p>
      )}
      {/* Przyciski leżą nad odnośnikiem rozciągniętym na całą kartę. */}
      <div className="relative z-10 -mx-2.5 flex items-center gap-1">
        <LikeButton
          liked={thread.liked_by_user}
          count={thread.like_count}
          disabled={like.isPending}
          onClick={() => like.mutate(!thread.liked_by_user)}
        />
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground tabular-nums"
        >
          <Link
            to={path}
            title="Komentarze"
            aria-label={`Komentarze: ${thread.comment_count}`}
          >
            <MessageCircle />
            {thread.comment_count}
          </Link>
        </Button>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            title="Usuń wątek"
            aria-label="Usuń wątek"
            onClick={onDelete}
            className="ml-auto text-muted-foreground"
          >
            <Trash2 />
          </Button>
        )}
      </div>
    </article>
  );
};

export default ThreadCard;
