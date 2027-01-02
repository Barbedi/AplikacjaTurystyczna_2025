import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Bell } from "lucide-react-native";
import { Avatar } from "@/src/components/ui/Avatar";
import { Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import { queryClient } from "@/src/config/queryClient";
import { useNotifications, viewNotifications } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { Notification } from "@/src/types";
import { cn } from "@/src/utils/cn";
import { timeAgo } from "@/src/utils/format";

// Bez czasu przeszłego, bo nie znamy płci użytkownika.
const labels: Record<Notification["type"], string> = {
  comment: "nowy komentarz w Twoim wątku",
  reply: "odpowiedź na Twój komentarz",
  thread_like: "polubienie Twojego wątku",
  comment_like: "polubienie Twojego komentarza",
};

const NotificationItem = ({ notification }: { notification: Notification }) => {
  const router = useRouter();
  const { type, user, text, unread, thread_id, comment_id } = notification;

  const open = () => {
    // Otwarty wcześniej wątek mógłby nie mieć jeszcze tego komentarza.
    queryClient.invalidateQueries({ queryKey: ["community"] });
    router.push({
      pathname: "/(screen)/shared/[id]",
      params: { id: thread_id, ...(comment_id && { comment: comment_id }) },
    });
  };

  return (
    <Pressable
      accessibilityRole="link"
      onPress={open}
      className={cn(
        "flex-row gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70",
        unread && "border-primary bg-accent",
      )}
    >
      <Avatar name={user.name} image={user.profile_image} />
      <View className="flex-1">
        <Text>
          <Text className="font-sans-medium">{user.name}</Text>: {labels[type]}
        </Text>
        <Text numberOfLines={2} className="text-sm text-muted-foreground">
          {text}
        </Text>
        <Text className="mt-1 text-xs text-muted-foreground">
          {unread ? "Nowe, " : ""}
          {timeAgo(notification.created_at)}
        </Text>
      </View>
    </Pressable>
  );
};

export default function NotificationsScreen() {
  const { data, isError } = useNotifications();
  const refresh = useRefresh(viewNotifications);

  useEffect(() => {
    viewNotifications();
  }, []);

  return (
    <Screen withHeader {...refresh}>
      {!!data?.data.length && (
        <View className="gap-3">
          {data.data.map((notification) => (
            <NotificationItem
              key={`${notification.type}-${notification.comment_id ?? notification.thread_id}-${notification.user.id}`}
              notification={notification}
            />
          ))}
        </View>
      )}
      {data?.data.length === 0 && (
        <EmptyState
          icon={Bell}
          title="Nie masz jeszcze powiadomień"
          description="Tu zobaczysz komentarze, odpowiedzi i polubienia."
        />
      )}
      {!data &&
        (isError ? (
          <ErrorState
            title="Nie udało się wczytać powiadomień"
            onRetry={viewNotifications}
          />
        ) : (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ))}
    </Screen>
  );
}
