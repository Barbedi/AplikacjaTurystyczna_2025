import { View } from "react-native";
import { Button } from "@/src/components/ui/Button";
import { Dialog } from "@/src/components/ui/Dialog";
import { Place } from "@/src/types";
import { describePlace } from "./PlacePicker";

interface PlaceDialogProps {
  place: Place | null;
  onClose: () => void;
  onAdd: (place: Place) => void;
}

/** Szczyt lub schronisko dotknięte na mapie. */
const PlaceDialog = ({ place, onClose, onAdd }: PlaceDialogProps) => (
  <Dialog
    visible={place !== null}
    title={place?.name ?? ""}
    message={place ? describePlace(place) : undefined}
    onClose={onClose}
  >
    <View className="flex-row gap-3">
      <Button
        title="Zamknij"
        variant="outline"
        className="flex-1"
        onPress={onClose}
      />
      <Button
        title="Dodaj do trasy"
        className="flex-1"
        onPress={() => place && onAdd(place)}
      />
    </View>
  </Dialog>
);

export default PlaceDialog;
