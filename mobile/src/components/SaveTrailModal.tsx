import { useState } from "react";
import { View } from "react-native";
import { Button } from "./ui/Button";
import { Dialog } from "./ui/Dialog";
import { Field } from "./ui/Field";

interface SaveTrailModalProps {
  visible: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (trailName: string) => void;
}

const SaveTrailModal = ({
  visible,
  loading,
  onCancel,
  onConfirm,
}: SaveTrailModalProps) => {
  const [name, setName] = useState("");

  return (
    <Dialog visible={visible} title="Zapisz trasę" onClose={onCancel}>
      <Field
        label="Nazwa trasy"
        placeholder="Np. Rysy od Palenicy"
        value={name}
        onChangeText={setName}
        maxLength={50}
        autoFocus
      />
      <View className="flex-row gap-3">
        <Button
          title="Anuluj"
          variant="outline"
          className="flex-1"
          onPress={onCancel}
        />
        <Button
          title="Zapisz"
          className="flex-1"
          loading={loading}
          disabled={!name.trim()}
          onPress={() => onConfirm(name.trim())}
        />
      </View>
    </Dialog>
  );
};

export default SaveTrailModal;
