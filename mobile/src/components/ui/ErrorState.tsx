import { CloudOff } from "lucide-react-native";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

interface ErrorStateProps {
  title: string;
  onRetry: () => void;
}

/** Dane się nie wczytały; pozwala spróbować jeszcze raz. */
export const ErrorState = ({ title, onRetry }: ErrorStateProps) => (
  <EmptyState
    icon={CloudOff}
    title={title}
    description="Sprawdź połączenie z internetem."
  >
    <Button
      title="Spróbuj ponownie"
      variant="outline"
      onPress={() => onRetry()}
    />
  </EmptyState>
);
