import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import commentSharedService from "@/services/commentShared.service";

interface CommentFormProps {
  sharedTrailId: number;
  /** Komentarz, na który odpowiadamy; bez niego powstaje nowy komentarz. */
  replyTo?: { id: number; name: string; mention: boolean };
  onDone?: () => void;
  onCancel?: () => void;
}

/** Kursor za wstawionym imieniem, żeby od razu pisać dalej. */
const focusAtEnd = (field: HTMLTextAreaElement | null) => {
  field?.focus();
  field?.setSelectionRange(field.value.length, field.value.length);
};

const CommentForm = ({
  sharedTrailId,
  replyTo,
  onDone,
  onCancel,
}: CommentFormProps) => {
  // Odpowiedzi mają jeden poziom, więc adresata odpowiedzi wskazuje imię.
  const mention = replyTo?.mention ? `@${replyTo.name} ` : "";
  const [content, setContent] = useState(mention);
  const text = content.trim();

  const add = useAction(
    () =>
      commentSharedService.addComment({
        shared_trail_id: sharedTrailId,
        content: text,
        parent_id: replyTo?.id,
      }),
    {
      error: "Nie udało się dodać komentarza",
      invalidate: [keys.community, keys.activities],
      onSuccess: () => {
        setContent("");
        onDone?.();
      },
    },
  );

  return (
    <form
      className="min-w-0 flex-1 space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        add.mutate();
      }}
    >
      <Textarea
        ref={replyTo && focusAtEnd}
        aria-label={
          replyTo ? `Odpowiedź do: ${replyTo.name}` : "Treść komentarza"
        }
        placeholder={replyTo ? "Napisz odpowiedź" : "Napisz komentarz"}
        maxLength={2000}
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          size={replyTo ? "sm" : "default"}
          disabled={!text || text === mention.trim() || add.isPending}
        >
          {replyTo ? "Odpowiedz" : "Dodaj komentarz"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Anuluj
          </Button>
        )}
      </div>
    </form>
  );
};

export default CommentForm;
