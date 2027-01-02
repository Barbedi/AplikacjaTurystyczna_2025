import { KeyboardAvoidingView, Modal, Pressable, View } from "react-native";
import { Heading, Text } from "./Text";

interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Okno na środku ekranu. Dotknięcie tła je zamyka. */
export const Dialog = ({
  visible,
  title,
  message,
  onClose,
  children,
}: DialogProps) => (
  <Modal
    transparent
    visible={visible}
    animationType="fade"
    onRequestClose={onClose}
  >
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Pressable
        accessible={false}
        className="flex-1 items-center justify-center bg-black/50 px-5"
        onPress={onClose}
      >
        <Pressable
          accessible={false}
          className="w-full max-w-sm gap-5 rounded-xl border border-border bg-popover p-6"
          onPress={(event) => event.stopPropagation()}
        >
          <View className="gap-2">
            <Heading>{title}</Heading>
            {message && (
              <Text className="text-muted-foreground">{message}</Text>
            )}
          </View>
          {children}
        </Pressable>
      </Pressable>
    </KeyboardAvoidingView>
  </Modal>
);
