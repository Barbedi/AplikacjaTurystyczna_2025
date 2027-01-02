import { useState } from "react";
import { View } from "react-native";
import { MessageSquareText, Star, Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Heading, Text } from "@/src/components/ui/Text";
import { useDeleteReview, useMyReviews } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { useTheme } from "@/src/theme";
import { formatDate2 } from "@/src/utils/format";

const Rating = ({ value }: { value: number }) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Ocena ${value} na 5`}
      className="flex-row gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={16}
          color={star <= value ? colors.warning : colors.input}
          fill={star <= value ? colors.warning : "none"}
        />
      ))}
    </View>
  );
};

export default function ReviewsScreen() {
  const { data: reviews, isError, refetch } = useMyReviews();
  const deleteReview = useDeleteReview();
  const [toDelete, setToDelete] = useState<number | null>(null);
  const refresh = useRefresh(refetch);

  return (
    <Screen withHeader {...refresh}>
      {reviews?.map((review) => {
        const subject = review.trail_name || review.peak_name || "Opinia";
        return (
          <Card key={review.id} className="gap-3">
            <View className="flex-row items-start gap-3">
              <Heading className="flex-1">{subject}</Heading>
              <IconButton
                label={`Usuń opinię: ${subject}`}
                icon={Trash2}
                className="-mr-3 -mt-3"
                onPress={() => setToDelete(review.id ?? null)}
              />
            </View>
            <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
              <Rating value={review.rating ?? 0} />
              {review.created_at && (
                <Text className="text-sm text-muted-foreground">
                  {formatDate2(review.created_at)}
                </Text>
              )}
            </View>
            <Text>{review.comment}</Text>
          </Card>
        );
      })}

      {reviews?.length === 0 && (
        <EmptyState
          icon={MessageSquareText}
          title="Nie masz jeszcze żadnych opinii"
          description="Opinie o trasach dodasz na stronie internetowej HikeUp."
        />
      )}
      {!reviews &&
        (isError ? (
          <ErrorState title="Nie udało się wczytać opinii" onRetry={refetch} />
        ) : (
          <>
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </>
        ))}

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć opinię?"
        loading={deleteReview.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete !== null &&
          deleteReview.mutate(toDelete, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </Screen>
  );
}
