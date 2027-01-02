import { useState } from "react";
import { useRouter } from "expo-router";
import { Button } from "@/src/components/ui/Button";
import { Field } from "@/src/components/ui/Field";
import { Screen } from "@/src/components/ui/Screen";
import { Select } from "@/src/components/ui/Select";
import { Text } from "@/src/components/ui/Text";
import { useCreateThread, useMyTrails } from "@/src/hooks/queries";

export default function NewThreadScreen() {
  const router = useRouter();
  const { data: trails } = useMyTrails();
  const createThread = useCreateThread();
  const [content, setContent] = useState("");
  const [trailId, setTrailId] = useState("");

  const publish = () =>
    createThread.mutate(
      { description: content.trim(), trailId: Number(trailId) || undefined },
      { onSuccess: () => router.back() },
    );

  return (
    <Screen withHeader>
      <Field
        label="Treść"
        placeholder="O co chcesz zapytać albo czym się podzielić?"
        multiline
        autoFocus
        maxLength={2000}
        value={content}
        onChangeText={setContent}
      />
      {!!trails?.data.length && (
        <Select
          label="Dołącz swoją trasę (opcjonalnie)"
          options={[
            { value: "", label: "Bez trasy" },
            ...trails.data.map(({ id, name }) => ({
              value: String(id),
              label: name,
            })),
          ]}
          value={trailId}
          onChange={setTrailId}
        />
      )}
      <Text className="text-sm text-muted-foreground">
        Wątek i dołączoną trasę zobaczą wszyscy zalogowani.
      </Text>
      <Button
        title="Opublikuj"
        disabled={!content.trim() && !trailId}
        loading={createThread.isPending}
        onPress={publish}
      />
    </Screen>
  );
}
