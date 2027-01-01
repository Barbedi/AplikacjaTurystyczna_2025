import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/src/components/ui/Button";
import { Field } from "@/src/components/ui/Field";
import { useAddComment } from "@/src/hooks/queries";

interface CommentFormProps {
  sharedTrailId: number;
  /** Komentarz, na który odpowiadamy; bez niego powstaje nowy komentarz. */
  replyTo?: { id: number; name: string; mention: boolean };
  onDone?: () => void;
}

const CommentForm = ({ sharedTrailId, replyTo, onDone }: CommentFormProps) => {
  // Odpowiedzi mają jeden poziom, więc adresata odpowiedzi wskazuje imię.
  const mention = replyTo?.mention ? `@${replyTo.name} ` : "";
  const [content, setContent] = useState(mention);
  const addComment = useAddComment(sharedTrailId);
  const text = content.trim();

  return (
    <View className="gap-3">
      <Field
        label={replyTo ? `Odpowiedź do: ${replyTo.name}` : "Twój komentarz"}
        placeholder={replyTo ? "Napisz odpowiedź" : "Napisz komentarz"}
        multiline
        autoFocus={!!replyTo}
        maxLength={2000}
        value={content}
        onChangeText={setContent}
      />
      <View className="flex-row gap-3">
        {replyTo && (
          <Button
            title="Anuluj"
            variant="outline"
            className="flex-1"
            onPress={onDone}
          />
        )}
        <Button
          title={replyTo ? "Odpowiedz" : "Opublikuj"}
          className="flex-1"
          disabled={!text || text === mention.trim()}
          loading={addComment.isPending}
          onPress={() =>
            addComment.mutate(
              { content: text, parent_id: replyTo?.id },
              {
                onSuccess: () => {
                  setContent("");
                  onDone?.();
                },
              },
            )
          }
        />
      </View>
    </View>
  );
};

export default CommentForm;
