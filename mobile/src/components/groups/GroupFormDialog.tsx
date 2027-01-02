import { useState } from "react";
import { TextInputProps, View } from "react-native";
import { Button } from "@/src/components/ui/Button";
import { Dialog } from "@/src/components/ui/Dialog";
import { Field } from "@/src/components/ui/Field";
import { Text } from "@/src/components/ui/Text";

interface GroupFormDialogProps extends Pick<
  TextInputProps,
  "placeholder" | "maxLength" | "autoCapitalize" | "autoCorrect"
> {
  visible: boolean;
  title: string;
  message: string;
  label: string;
  submitLabel: string;
  loading: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (value: string) => void;
}

/** Jedno pole: nazwa nowej grupy albo kod. */
const GroupFormDialog = ({
  visible,
  title,
  message,
  label,
  submitLabel,
  loading,
  error,
  onClose,
  onSubmit,
  ...field
}: GroupFormDialogProps) => {
  const [value, setValue] = useState("");
  const text = value.trim();

  return (
    <Dialog visible={visible} title={title} message={message} onClose={onClose}>
      <Field
        label={label}
        value={value}
        onChangeText={setValue}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => text && !loading && onSubmit(text)}
        {...field}
      />
      {error && (
        <Text accessibilityRole="alert" className="text-destructive">
          {error}
        </Text>
      )}
      <View className="flex-row gap-3">
        <Button
          title="Anuluj"
          variant="outline"
          className="flex-1"
          onPress={onClose}
        />
        <Button
          title={submitLabel}
          className="flex-1"
          disabled={!text}
          loading={loading}
          onPress={() => onSubmit(text)}
        />
      </View>
    </Dialog>
  );
};

export default GroupFormDialog;
