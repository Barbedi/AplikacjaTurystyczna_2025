import { useState } from "react";
import { FlatList, Modal, Pressable, View } from "react-native";
import { House, Mountain, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Field } from "@/src/components/ui/Field";
import { IconButton } from "@/src/components/ui/IconButton";
import { Heading, Text } from "@/src/components/ui/Text";
import { usePlaces } from "@/src/hooks/queries";
import { useTheme } from "@/src/theme";
import { Place } from "@/src/types";

export const describePlace = ({ kind, elevation, region }: Place) =>
  [
    kind === "peak" ? "Szczyt" : "Schronisko",
    elevation && `${elevation} m n.p.m.`,
    region,
  ]
    .filter(Boolean)
    .join(" · ");

/** „swinica” znajduje też „Świnicę”. */
const simplify = (text: string) =>
  text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

interface PlacePickerProps {
  visible: boolean;
  onClose: () => void;
  onPick: (place: Place) => void;
}

/** Wyszukiwarka szczytów i schronisk do planowanej trasy. */
const PlacePicker = ({ visible, onClose, onPick }: PlacePickerProps) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { data: places, isError, refetch } = usePlaces();
  const [text, setText] = useState("");
  const search = simplify(text.trim());

  const close = () => {
    setText("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <View
        className="flex-1 gap-4 bg-background px-5"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View className="flex-row items-center justify-between">
          <Heading className="text-2xl">Dodaj miejsce</Heading>
          <IconButton label="Zamknij" icon={X} onPress={close} />
        </View>
        <Field
          label="Szczyt lub schronisko"
          placeholder="Np. Kasprowy Wierch"
          autoCorrect={false}
          autoFocus
          value={text}
          onChangeText={setText}
        />
        {places ? (
          <FlatList
            data={places.filter(({ name }) => simplify(name).includes(search))}
            keyExtractor={({ kind, id }) => `${kind}-${id}`}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            ItemSeparatorComponent={() => <View className="h-px bg-border" />}
            ListEmptyComponent={
              <Text className="text-muted-foreground">
                Nie ma takiego miejsca. Sprawdź pisownię.
              </Text>
            }
            renderItem={({ item }) => {
              const Icon = item.kind === "peak" ? Mountain : House;
              return (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onPick(item);
                    close();
                  }}
                  className="min-h-14 flex-row items-center gap-4 py-3 active:opacity-60"
                >
                  <Icon size={20} color={colors.primary} />
                  <View className="flex-1">
                    <Text className="font-sans-medium">{item.name}</Text>
                    <Text className="text-sm text-muted-foreground">
                      {describePlace(item)}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
          />
        ) : isError ? (
          <ErrorState title="Nie udało się wczytać miejsc" onRetry={refetch} />
        ) : (
          <Skeleton className="h-60" />
        )}
      </View>
    </Modal>
  );
};

export default PlacePicker;
