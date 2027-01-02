import { useState } from "react";
import { View } from "react-native";
import { Button } from "./ui/Button";
import { Dialog } from "./ui/Dialog";
import { Field } from "./ui/Field";

interface ShareModalProps {
  visible: boolean;
  loading?: boolean;
  onConfirm: (description: string) => void;
  onCancel: () => void;
}

const ShareModal = ({
  visible,
  loading,
  onConfirm,
  onCancel,
}: ShareModalProps) => {
  const [description, setDescription] = useState("");

  return (
    <Dialog
      visible={visible}
      title="Udostępnij trasę"
      message="Trasę zobaczą wszyscy w zakładce Społeczność."
      onClose={onCancel}
    >
      <Field
        label="Opis (opcjonalnie)"
        placeholder="Np. najlepiej wyjść przed świtem"
        value={description}
        onChangeText={setDescription}
      />
      <View className="flex-row gap-3">
        <Button
          title="Anuluj"
          variant="outline"
          className="flex-1"
          onPress={onCancel}
        />
        <Button
          title="Udostępnij"
          className="flex-1"
          loading={loading}
          onPress={() => onConfirm(description.trim())}
        />
      </View>
    </Dialog>
  );
};

export default ShareModal;
