import { useState } from "react";
import { cn } from "cn";
import { ThumbsUp } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { CommentShared, ExtendedCommunityTrails } from "@/assets/Data";
import QueryView from "@/components/panel/QueryView";
import TrailStats from "@/components/panel/TrailStats";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  keys,
  useComments,
  useCommunityTrail,
  useLikes,
  useTrail,
} from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import commentSharedService from "@/services/commentShared.service";
import likeTrailService from "@/services/LikeTrail.service";
import { timeAgo } from "@/utils/format";

const LikeButton = ({ sharedTrailId }: { sharedTrailId: number }) => {
  const { data: likes } = useLikes(sharedTrailId);
  const liked = !!likes?.likedByUser;
  const toggle = useAction(
    () =>
      liked
        ? likeTrailService.unlikeTrail(sharedTrailId)
        : likeTrailService.likeTrail(sharedTrailId),
    {
      error: "Nie udało się zapisać polubienia",
      invalidate: [[...keys.community, "likes"], keys.activities],
    },
  );

  return (
    <Button
      variant="outline"
      aria-pressed={liked}
      disabled={!likes || toggle.isPending}
      onClick={() => toggle.mutate()}
    >
      <ThumbsUp className={cn(liked && "fill-primary text-primary")} />
      {liked ? "Lubisz to" : "Lubię to"}
      <span className="tabular-nums">{likes?.totalLikes ?? 0}</span>
    </Button>
  );
};

/** Odpowiedzi od najstarszej, zaraz pod swoim komentarzem. */
const inThreadOrder = (comments: CommentShared[]) =>
  comments
    .filter(({ parent_id }) => !parent_id)
    .flatMap((root) => [
      root,
      ...comments.filter(({ parent_id }) => parent_id === root.id).reverse(),
    ]);

const Comments = ({ sharedTrailId }: { sharedTrailId: number }) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const comments = useComments(sharedTrailId);
  const add = useAction(
    () =>
      commentSharedService.addComment({
        shared_trail_id: sharedTrailId,
        user_id: user!.id,
        content: content.trim(),
      }),
    {
      error: "Nie udało się dodać komentarza",
      invalidate: [[...keys.community, "comments"], keys.activities],
      onSuccess: () => setContent(""),
    },
  );

  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <h2 className="font-lora text-xl font-semibold">
        Komentarze{comments.data && ` (${comments.data.length})`}
      </h2>
      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          add.mutate();
        }}
      >
        <UserAvatar name={user?.name} image={user?.profile_image} />
        <div className="flex-1 space-y-2">
          <Textarea
            aria-label="Treść komentarza"
            placeholder="Napisz komentarz"
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
          <Button type="submit" disabled={!content.trim() || add.isPending}>
            Dodaj komentarz
          </Button>
        </div>
      </form>
      <QueryView
        query={comments}
        empty={
          <p className="text-muted-foreground">
            Nie ma jeszcze komentarzy. Napisz pierwszy.
          </p>
        }
      >
        {(list) => (
          <ul className="divide-y">
            {inThreadOrder(list).map((comment) => (
              <li
                key={comment.id}
                className={cn(
                  "flex gap-3 py-4 last:pb-0",
                  comment.parent_id && "ml-12",
                )}
              >
                <UserAvatar
                  name={comment.user?.name}
                  image={comment.user?.profile_image}
                />
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{comment.user?.name}</span>
                    <span className="text-muted-foreground">
                      , {timeAgo(comment.created_at ?? "")}
                    </span>
                  </p>
                  <p className="mt-1 max-w-prose break-words whitespace-pre-line">
                    {comment.content}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </section>
  );
};

const SharedTrail = ({ shared }: { shared: ExtendedCommunityTrails }) => {
  const { data: trail } = useTrail(shared.trail_id ?? 0);

  return (
    <article className="space-y-5 rounded-xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <UserAvatar name={shared.user_name} image={shared.user_profile_image} />
        <div>
          <p className="font-medium">{shared.user_name}</p>
          <p className="text-sm text-muted-foreground">
            {timeAgo(shared.created_at)}
          </p>
        </div>
      </div>
      <div>
        <h1 className="font-lora text-3xl font-semibold break-words">
          {shared.trail_name ?? "Wątek"}
        </h1>
        {shared.shared_description && (
          <p className="mt-2 max-w-prose break-words whitespace-pre-line">
            {shared.shared_description}
          </p>
        )}
      </div>
      {trail && <TrailStats trail={trail} />}
      <div className="flex flex-wrap gap-2">
        <LikeButton sharedTrailId={shared.shared_id} />
        {shared.trail_id && (
          <Button asChild>
            <Link to={`/dashboard/community-trails/edit/${shared.trail_id}`}>
              Zobacz trasę
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
};

const CommunityTrails = () => {
  const id = Number(useParams<{ id: string }>().id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <QueryView query={useCommunityTrail(id)}>
        {(shared) => <SharedTrail shared={shared} />}
      </QueryView>
      <Comments sharedTrailId={id} />
    </div>
  );
};

export default CommunityTrails;
