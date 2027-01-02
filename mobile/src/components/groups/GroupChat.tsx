import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  HostInstance,
  KeyboardAvoidingView,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { SendHorizontal } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Avatar } from "@/src/components/ui/Avatar";
import { Button } from "@/src/components/ui/Button";
import { Text } from "@/src/components/ui/Text";
import {
  markGroupRead,
  useDeleteMessage,
  useSendMessage,
} from "@/src/hooks/groups";
import { useProfile } from "@/src/hooks/queries";
import { useTheme } from "@/src/theme";
import { Group, GroupMessage } from "@/src/types";
import { cn } from "@/src/utils/cn";
import { timeAgo } from "@/src/utils/format";

interface MessageProps {
  message: GroupMessage;
  isMine: boolean;
  onDelete: () => void;
}

const Message = ({ message, isMine, onDelete }: MessageProps) => {
  const bubble = (
    <View
      className={cn(
        "rounded-xl px-4 py-2",
        isMine ? "bg-primary" : "bg-secondary",
      )}
    >
      <Text
        className={
          isMine ? "text-primary-foreground" : "text-secondary-foreground"
        }
      >
        {message.content}
      </Text>
    </View>
  );

  return (
    <View className={cn("flex-row gap-2", isMine && "justify-end")}>
      {!isMine && (
        <Avatar
          name={message.user.name}
          image={message.user.profile_image}
          size={32}
        />
      )}
      <View className={cn("max-w-[80%] gap-1", isMine && "items-end")}>
        <Text className="text-xs text-muted-foreground">
          {!isMine && `${message.user.name}, `}
          {timeAgo(message.created_at)}
        </Text>
        {isMine ? (
          <Pressable
            accessibilityHint="Przytrzymaj, aby usunąć"
            accessibilityActions={[{ name: "delete", label: "Usuń" }]}
            onAccessibilityAction={onDelete}
            onLongPress={onDelete}
            className="active:opacity-70"
          >
            {bubble}
          </Pressable>
        ) : (
          bubble
        )}
      </View>
    </View>
  );
};

interface GroupChatProps {
  group: Group;
  /** Trzymana wyżej, żeby przetrwała przejście do mapy. */
  content: string;
  onContentChange: (content: string) => void;
  onShowOlder: () => void;
}

const GroupChat = ({
  group,
  content,
  onContentChange,
  onShowOlder,
}: GroupChatProps) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { data: user } = useProfile();
  const send = useSendMessage(group.id);
  const remove = useDeleteMessage(group.id);
  const [toDelete, setToDelete] = useState<GroupMessage | null>(null);
  const container = useRef<HostInstance>(null);
  const [top, setTop] = useState(0);
  const text = content.trim();
  const lastId = group.messages[group.messages.length - 1]?.id;

  useEffect(() => {
    if (lastId) markGroupRead(group.id, lastId);
  }, [group.id, lastId]);

  return (
    <View
      ref={container}
      className="flex-1"
      // Klawiatura liczy się od góry ekranu, a nad rozmową jest nagłówek.
      onLayout={() => container.current?.measureInWindow((_x, y) => setTop(y))}
    >
      <KeyboardAvoidingView
        behavior="padding"
        // Margines na dolny pasek chowa się za klawiaturą.
        keyboardVerticalOffset={top - insets.bottom}
        style={{ flex: 1 }}
      >
        {group.messages.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-center text-muted-foreground">
              Co sądzisz o trasie? Zacznij rozmowę.
            </Text>
          </View>
        ) : (
          <FlatList
            // Odwrócona lista zaczyna od najnowszej wiadomości na dole.
            inverted
            data={[...group.messages].reverse()}
            keyExtractor={({ id }) => String(id)}
            contentContainerStyle={{ padding: 20, gap: 16 }}
            keyboardShouldPersistTaps="handled"
            // Kto czyta starsze, tego nowa wiadomość nie przewija na dół.
            maintainVisibleContentPosition={{
              minIndexForVisible: 0,
              autoscrollToTopThreshold: 60,
            }}
            ListFooterComponent={
              group.message_count > group.messages.length ? (
                <Button
                  title="Pokaż starsze wiadomości"
                  variant="outline"
                  onPress={onShowOlder}
                />
              ) : undefined
            }
            renderItem={({ item }) => (
              <Message
                message={item}
                isMine={item.user.id === user?.id}
                onDelete={() => setToDelete(item)}
              />
            )}
          />
        )}

        <View
          className="flex-row items-end gap-3 border-t border-border bg-card px-4 pt-3"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <TextInput
            accessibilityLabel="Wiadomość"
            placeholder="Napisz wiadomość"
            placeholderTextColor={colors["muted-foreground"]}
            selectionColor={colors.primary}
            keyboardAppearance={isDark ? "dark" : "light"}
            multiline
            maxLength={2000}
            value={content}
            onChangeText={onContentChange}
            className="max-h-32 min-h-12 flex-1 rounded-lg border border-input bg-background px-4 py-3 font-sans text-foreground focus:border-ring"
            // Bez klasy text-base: jej lineHeight przesuwa tekst w polu na iOS.
            style={{ fontSize: 16 }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wyślij"
            disabled={!text || send.isPending}
            onPress={() =>
              send.mutate(text, { onSuccess: () => onContentChange("") })
            }
            className={cn(
              "size-12 items-center justify-center rounded-lg bg-primary active:opacity-80",
              (!text || send.isPending) && "opacity-50",
            )}
          >
            <SendHorizontal size={20} color={colors["primary-foreground"]} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć wiadomość?"
        message="Zniknie u wszystkich w grupie."
        loading={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          remove.mutate(toDelete.id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </View>
  );
};

export default GroupChat;
