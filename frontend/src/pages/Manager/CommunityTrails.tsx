import { useParams } from "react-router-dom";
import { Thread } from "@/assets/Data";
import CommentSection from "@/components/community/CommentSection";
import LikeButton from "@/components/community/LikeButton";
import ThreadAuthor from "@/components/community/ThreadAuthor";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useThread, useTrail } from "@/hooks/queries";
import { useThreadLike } from "@/hooks/useLike";

const ThreadTrail = ({ trailId }: { trailId: number }) => (
  <QueryView
    query={useTrail(trailId)}
    loading={<Skeleton className="h-28 rounded-xl" />}
  >
    {(trail) => (
      <TrailCard
        trail={trail}
        to={`/dashboard/community-trails/edit/${trail.id}`}
      />
    )}
  </QueryView>
);

const ThreadDetails = ({ thread }: { thread: Thread }) => {
  const like = useThreadLike(thread.shared_id);

  return (
    <article className="space-y-4 rounded-xl border bg-card p-5 pb-3">
      <ThreadAuthor thread={thread}>
        <h1 className="font-medium break-words">
          <span className="sr-only">Wątek: </span>
          {thread.user_name}
        </h1>
      </ThreadAuthor>
      {thread.shared_description && (
        <p className="max-w-prose break-words whitespace-pre-line">
          {thread.shared_description}
        </p>
      )}
      {thread.trail_id && <ThreadTrail trailId={thread.trail_id} />}
      <div className="-ml-2.5">
        <LikeButton
          liked={thread.liked_by_user}
          count={thread.like_count}
          disabled={like.isPending}
          onClick={() => like.mutate(!thread.liked_by_user)}
        />
      </div>
    </article>
  );
};

const CommunityTrails = () => {
  const id = Number(useParams<{ id: string }>().id);

  return (
    <div className="mx-auto max-w-3xl">
      <QueryView query={useThread(id)}>
        {(thread) => (
          <div className="space-y-6">
            <ThreadDetails thread={thread} />
            <CommentSection key={id} sharedTrailId={id} />
          </div>
        )}
      </QueryView>
    </div>
  );
};

export default CommunityTrails;
