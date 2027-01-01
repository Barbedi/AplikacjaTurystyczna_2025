import { View } from "react-native";
import { Button } from "./ui/Button";
import { Dialog } from "./ui/Dialog";

interface ConfirmDeleteModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmDeleteModal = ({
  visible,
  title = "Usuń element?",
  message = "Tej operacji nie będzie można cofnąć.",
  loading,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) => (
  <Dialog visible={visible} title={title} message={message} onClose={onCancel}>
    <View className="flex-row gap-3">
      <Button
        title="Anuluj"
        variant="outline"
        className="flex-1"
        onPress={onCancel}
      />
      <Button
        title="Usuń"
        variant="destructive"
        className="flex-1"
        loading={loading}
        onPress={onConfirm}
      />
    </View>
  </Dialog>
);

export default ConfirmDeleteModal;
