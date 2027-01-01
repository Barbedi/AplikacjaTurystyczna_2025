import { Modal, Pressable, View } from "react-native";
import { Button } from "./ui/Button";
import { Heading, Text } from "./ui/Text";

interface ConfirmDeleteModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmDeleteModal = ({
  visible,
  title = "Usuń element?",
  message = "Tej operacji nie będzie można cofnąć.",
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) => (
  <Modal
    transparent
    visible={visible}
    animationType="fade"
    onRequestClose={onCancel}
  >
    <Pressable
      accessible={false}
      className="flex-1 items-center justify-center bg-black/50 px-5"
      onPress={onCancel}
    >
      <Pressable
        accessible={false}
        className="w-full max-w-sm gap-5 rounded-xl border border-border bg-popover p-6"
        onPress={(event) => event.stopPropagation()}
      >
        <View className="gap-2">
          <Heading>{title}</Heading>
          <Text className="text-muted-foreground">{message}</Text>
        </View>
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
            onPress={onConfirm}
          />
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

export default ConfirmDeleteModal;
