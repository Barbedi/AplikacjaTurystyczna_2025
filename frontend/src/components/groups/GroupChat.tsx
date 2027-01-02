import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { SendHorizontal, Trash2 } from "lucide-react";
import { Group } from "@/assets/Data";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import groupsService from "@/services/groups.service";
import { timeAgo } from "@/utils/format";

interface GroupChatProps {
  group: Group;
  onShowOlder: () => void;
}

const GroupChat = ({ group, onShowOlder }: GroupChatProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const isAtBottom = useRef(true);
  const lastId = group.messages[group.messages.length - 1]?.id;

  const send = useAction(
    () => groupsService.addMessage(group.id, content.trim()),
    {
      error: "Nie udało się wysłać wiadomości",
      invalidate: [keys.groups],
      onSuccess: () => {
        setContent("");
        isAtBottom.current = true;
      },
    },
  );
  const remove = useAction(
    (id: number) => groupsService.removeMessage(group.id, id),
    { error: "Nie udało się usunąć wiadomości", invalidate: [keys.groups] },
  );

  // Kto czyta starsze wiadomości, tego nowa nie przewija na dół.
  useLayoutEffect(() => {
    if (isAtBottom.current) {
      list.current?.scrollTo({ top: list.current.scrollHeight });
    }
  }, [lastId]);

  useEffect(() => {
    if (!lastId) return;
    groupsService
      .markRead(group.id, lastId)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: [...keys.groups, "list"] }),
      )
      .catch(() => {}); // Licznik zniknie przy następnej wiadomości.
  }, [group.id, lastId, queryClient]);

  const submit = () => {
    if (content.trim() && !send.isPending) send.mutate();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={list}
        role="log"
        aria-label="Rozmowa"
        // Dostęp z klawiatury do przewijania.
        tabIndex={0}
        onScroll={({ currentTarget: el }) => {
          isAtBottom.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {group.message_count > group.messages.length && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={onShowOlder}
          >
            Pokaż starsze wiadomości
          </Button>
        )}
        {group.messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Co sądzisz o trasie? Zacznij rozmowę.
          </p>
        )}
        {group.messages.map((message) => {
          const isMine = message.user.id === user?.id;
          return (
            <div
              key={message.id}
              className={cn("group flex gap-2", isMine && "flex-row-reverse")}
            >
              {!isMine && (
                <UserAvatar
                  name={message.user.name}
                  image={message.user.profile_image}
                  className="size-8 text-sm"
                />
              )}
              <div
                className={cn("max-w-[80%] min-w-0", isMine && "text-right")}
              >
                <p className="text-xs text-muted-foreground">
                  {!isMine && `${message.user.name}, `}
                  {timeAgo(message.created_at)}
                </p>
                <p
                  className={cn(
                    "mt-1 inline-block max-w-full rounded-lg px-3 py-2 text-left text-sm break-words whitespace-pre-line",
                    isMine
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {message.content}
                </p>
              </div>
              {isMine && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  title="Usuń wiadomość"
                  aria-label="Usuń wiadomość"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(message.id)}
                  className="self-end text-muted-foreground lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          );
        })}
      </div>
      <form
        className="flex items-end gap-2 border-t p-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Textarea
          aria-label="Wiadomość"
          placeholder="Napisz wiadomość"
          maxLength={2000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit();
            }
          }}
          className="max-h-32 min-h-9"
        />
        <Button
          type="submit"
          size="icon"
          title="Wyślij"
          aria-label="Wyślij"
          disabled={!content.trim() || send.isPending}
        >
          <SendHorizontal />
        </Button>
      </form>
    </div>
  );
};

export default GroupChat;
