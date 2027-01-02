import { Thread } from "@/assets/Data";
import UserAvatar from "@/components/panel/UserAvatar";
import { timeAgo } from "@/utils/format";

interface ThreadAuthorProps {
  thread: Thread;
  /** Podpis autora, np. jako odnośnik do wątku. */
  children: React.ReactNode;
}

const ThreadAuthor = ({ thread, children }: ThreadAuthorProps) => (
  <div className="flex items-center gap-3">
    <UserAvatar name={thread.user_name} image={thread.user_profile_image} />
    <div className="min-w-0">
      {children}
      <p className="text-sm text-muted-foreground">
        {timeAgo(thread.created_at)}
      </p>
    </div>
  </div>
);

export default ThreadAuthor;
