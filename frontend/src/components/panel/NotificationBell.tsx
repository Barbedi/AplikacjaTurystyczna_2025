import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { Notification, Notifications } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { keys, useNotifications } from "@/hooks/queries";
import notificationsService from "@/services/notifications.service";
import { timeAgo } from "@/utils/format";
import UserAvatar from "./UserAvatar";

// Bez czasu przeszłego, bo nie znamy płci użytkownika.
const labels: Record<Notification["type"], string> = {
  comment: "nowy komentarz w Twoim wątku",
  reply: "odpowiedź na Twój komentarz",
  thread_like: "polubienie Twojego wątku",
  comment_like: "polubienie Twojego komentarza",
};

const getPath = ({ thread_id, comment_id }: Notification) =>
  `/dashboard/community-trails/${thread_id}${
    comment_id ? `#comment-${comment_id}` : ""
  }`;

const NotificationBell = () => {
  const queryClient = useQueryClient();
  const { data, isError, refetch } = useNotifications();
  const unread = data?.unread ?? 0;

  const handleOpenChange = async (open: boolean) => {
    if (!open) return;
    // Najpierw świeża lista, żeby nie oznaczyć czegoś, czego nie widać.
    const { isSuccess } = await refetch();
    if (!isSuccess) return;
    try {
      await notificationsService.markSeen();
    } catch {
      return; // Licznik zostaje i zniknie przy następnym otwarciu.
    }
    // Wyróżnienie nowych zostaje do następnego pobrania listy.
    queryClient.setQueryData<Notifications>(
      keys.notifications,
      (current) => current && { ...current, unread: 0 },
    );
  };

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Powiadomienia"
          aria-label={`Powiadomienia, nowe: ${unread}`}
          className="relative"
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={8}
        className="max-h-[min(32rem,var(--radix-dropdown-menu-content-available-height))] w-96 max-w-[calc(100vw-1rem)]"
      >
        <DropdownMenuLabel>Powiadomienia</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {data?.data.map((notification) => (
          <DropdownMenuItem
            key={`${notification.type}-${notification.comment_id ?? notification.thread_id}-${notification.user.id}`}
            asChild
          >
            <Link
              to={getPath(notification)}
              // Otwarty wcześniej wątek mógłby nie mieć jeszcze tego komentarza.
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: keys.community })
              }
              className={cn(
                "items-start gap-3 py-2",
                notification.unread && "bg-primary/10",
              )}
            >
              <UserAvatar
                name={notification.user.name}
                image={notification.user.profile_image}
                className="size-8"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words">
                  <span className="font-medium">{notification.user.name}</span>:{" "}
                  {labels[notification.type]}
                  {notification.unread && (
                    <span className="sr-only"> (nowe)</span>
                  )}
                </span>
                <span className="line-clamp-2 break-words text-muted-foreground">
                  {notification.text}
                </span>
                <span className="text-xs text-muted-foreground">
                  {timeAgo(notification.created_at)}
                </span>
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        {!data?.data.length && (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            {data
              ? "Tu zobaczysz komentarze, odpowiedzi i polubienia."
              : isError
                ? "Nie udało się pobrać powiadomień."
                : "Ładowanie..."}
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationBell;
