import { useState } from "react";
import { cn } from "cn";
import { Plus, X } from "lucide-react";
import { Group, GroupTask } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import groupsService from "@/services/groups.service";

/** Plan działania: wspólna lista rzeczy do ustalenia i zrobienia. */
const GroupTasks = ({ group }: { group: Group }) => {
  const [content, setContent] = useState("");
  const invalidate = [keys.groups];
  const add = useAction(() => groupsService.addTask(group.id, content.trim()), {
    error: "Nie udało się dodać punktu",
    invalidate,
    onSuccess: () => setContent(""),
  });
  const toggle = useAction(
    ({ id, done }: GroupTask) => groupsService.setTaskDone(group.id, id, !done),
    { error: "Nie udało się zmienić punktu", invalidate },
  );
  const remove = useAction(
    (id: number) => groupsService.removeTask(group.id, id),
    { error: "Nie udało się usunąć punktu", invalidate },
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {group.tasks.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Dodaj, co trzeba ustalić: godzinę i miejsce zbiórki, dojazd, sprzęt.
          </p>
        )}
        <ul className="space-y-1">
          {group.tasks.map((task) => (
            <li key={task.id} className="flex items-start gap-2">
              <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 hover:bg-accent">
                <input
                  type="checkbox"
                  checked={task.done}
                  disabled={toggle.isPending}
                  onChange={() => toggle.mutate(task)}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span
                  className={cn(
                    "min-w-0 break-words",
                    task.done && "text-muted-foreground line-through",
                  )}
                >
                  {task.content}
                </span>
              </label>
              <Button
                variant="ghost"
                size="icon-sm"
                title="Usuń punkt"
                aria-label={`Usuń punkt: ${task.content}`}
                disabled={remove.isPending}
                onClick={() => remove.mutate(task.id)}
                className="text-muted-foreground"
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="flex gap-2 border-t p-3"
        onSubmit={(event) => {
          event.preventDefault();
          add.mutate();
        }}
      >
        <Input
          aria-label="Nowy punkt planu"
          placeholder="np. Zbiórka o 6:00 na Palenicy"
          maxLength={300}
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <Button
          type="submit"
          size="icon"
          title="Dodaj punkt"
          aria-label="Dodaj punkt"
          disabled={!content.trim() || add.isPending}
        >
          <Plus />
        </Button>
      </form>
    </div>
  );
};

export default GroupTasks;
