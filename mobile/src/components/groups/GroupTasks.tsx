import { useState } from "react";
import { Pressable, View } from "react-native";
import { Plus, Square, SquareCheckBig, X } from "lucide-react-native";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { Field } from "@/src/components/ui/Field";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import { useAddTask, useDeleteTask, useSetTaskDone } from "@/src/hooks/groups";
import { useTheme } from "@/src/theme";
import { Group } from "@/src/types";
import { cn } from "@/src/utils/cn";

/** Plan działania: wspólna lista rzeczy do ustalenia i zrobienia. */
const GroupTasks = ({ group }: { group: Group }) => {
  const { colors } = useTheme();
  const addTask = useAddTask(group.id);
  const setDone = useSetTaskDone(group.id);
  const deleteTask = useDeleteTask(group.id);
  const [content, setContent] = useState("");
  const text = content.trim();

  const add = () => {
    if (!text || addTask.isPending) return;
    addTask.mutate(text, { onSuccess: () => setContent("") });
  };

  return (
    <Screen withHeader>
      <View className="gap-3">
        <Field
          label="Nowy punkt planu"
          placeholder="Np. Zbiórka o 6:00 na Palenicy"
          maxLength={300}
          value={content}
          onChangeText={setContent}
          returnKeyType="done"
          onSubmitEditing={add}
        />
        <Button
          title="Dodaj punkt"
          icon={Plus}
          disabled={!text}
          loading={addTask.isPending}
          onPress={add}
        />
      </View>

      {group.tasks.length === 0 ? (
        <Text className="text-center text-muted-foreground">
          Dodaj, co trzeba ustalić: godzinę i miejsce zbiórki, dojazd, sprzęt.
        </Text>
      ) : (
        <Card className="overflow-hidden p-0">
          {group.tasks.map(({ id, content: task, done }, index) => {
            const Icon = done ? SquareCheckBig : Square;
            return (
              <View
                key={id}
                className={cn(
                  "flex-row items-center pr-1",
                  index > 0 && "border-t border-border",
                )}
              >
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  disabled={setDone.isPending}
                  onPress={() => setDone.mutate({ id, done: !done })}
                  className="min-h-12 flex-1 flex-row items-center gap-3 py-3 pl-4 active:opacity-60"
                >
                  <Icon
                    size={22}
                    color={done ? colors.primary : colors["muted-foreground"]}
                  />
                  <Text
                    className={cn(
                      "flex-1",
                      done && "text-muted-foreground line-through",
                    )}
                  >
                    {task}
                  </Text>
                </Pressable>
                <IconButton
                  label={`Usuń punkt: ${task}`}
                  icon={X}
                  disabled={deleteTask.isPending}
                  onPress={() => deleteTask.mutate(id)}
                />
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
};

export default GroupTasks;
