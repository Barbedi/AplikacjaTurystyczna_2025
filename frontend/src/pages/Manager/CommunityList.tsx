import { useState } from "react";
import { Share2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ExtendedCommunityTrails } from "@/assets/Data";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { keys, useCommunityTrails } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import communityTrailsService from "@/services/communitytrails.service";
import { timeAgo } from "@/utils/format";

const CommunityList = () => {
  const { user } = useAuth();
  const [toDelete, setToDelete] = useState<ExtendedCommunityTrails | null>(
    null,
  );
  const remove = useAction(
    (id: number) => communityTrailsService.deleteCommunityTrail(id),
    {
      success: "Usunięto ze społeczności",
      error: "Nie udało się usunąć ze społeczności",
      invalidate: [keys.community, keys.statistics, keys.activities],
    },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Społeczność"
        description="Trasy, którymi dzielą się inni. Swoją udostępnisz na jej stronie."
      />
      <QueryView
        query={useCommunityTrails()}
        empty={
          <EmptyState
            icon={Share2}
            title="Nikt nie udostępnił jeszcze trasy"
            description="Otwórz swoją trasę i kliknij „Udostępnij”."
          />
        }
      >
        {(trails) => (
          <div className="space-y-3">
            {trails.map((trail) => (
              <article
                key={trail.shared_id}
                className="relative flex items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-ring"
              >
                <UserAvatar
                  name={trail.user_name}
                  image={trail.user_profile_image}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">
                    {trail.user_name}, {timeAgo(trail.created_at)}
                  </p>
                  <h2 className="font-lora text-lg font-semibold break-words">
                    <Link
                      to={`/dashboard/community-trails/${trail.shared_id}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                    >
                      {trail.trail_name ?? "Wątek"}
                    </Link>
                  </h2>
                  {trail.shared_description && (
                    <p className="mt-1 line-clamp-2 max-w-prose break-words">
                      {trail.shared_description}
                    </p>
                  )}
                </div>
                {user?.id === trail.user_id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    title={
                      trail.trail_id ? "Cofnij udostępnienie" : "Usuń wątek"
                    }
                    aria-label={
                      trail.trail_id ? "Cofnij udostępnienie" : "Usuń wątek"
                    }
                    onClick={() => setToDelete(trail)}
                    className="relative z-10"
                  >
                    <Trash2 />
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
      </QueryView>
      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.shared_id)}
        title={
          toDelete?.trail_id
            ? `Cofnąć udostępnienie trasy „${toDelete.trail_name}”?`
            : "Usunąć wątek?"
        }
        description={
          toDelete?.trail_id
            ? "Znikną jej polubienia i komentarze. Sama trasa zostanie w „Moich trasach”."
            : "Znikną też jego polubienia i komentarze."
        }
        confirmLabel={
          toDelete?.trail_id ? "Cofnij udostępnienie" : "Usuń wątek"
        }
        destructive
      />
    </div>
  );
};

export default CommunityList;
