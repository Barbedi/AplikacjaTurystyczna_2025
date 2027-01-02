import { useState } from "react";
import { Copy, UserMinus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Group, GroupMember } from "@/assets/Data";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import groupsService from "@/services/groups.service";
import { copyText } from "@/utils/copyText";

/** Kod zaproszenia, lista osób i wyjście z grupy. */
const GroupMembers = ({ group }: { group: Group }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [toRemove, setToRemove] = useState<GroupMember | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const isOwner = group.owner_id === user?.id;
  const code = `${group.code.slice(0, 4)}-${group.code.slice(4)}`;

  const remove = useAction(
    (id: number) => groupsService.removeMember(group.id, id),
    {
      success: "Osoba usunięta, a kod grupy zmieniony",
      error: "Nie udało się usunąć osoby",
      invalidate: [keys.groups],
    },
  );
  const leave = useAction(
    async () => {
      await (isOwner
        ? groupsService.remove(group.id)
        : groupsService.removeMember(group.id, user!.id));
      // Przed odświeżeniem list, bo tej grupy nie da się już pobrać.
      await navigate("/dashboard/groups");
    },
    {
      success: isOwner ? "Grupa usunięta" : "Nie należysz już do grupy",
      error: isOwner
        ? "Nie udało się usunąć grupy"
        : "Nie udało się opuścić grupy",
      invalidate: [[...keys.groups, "list"]],
    },
  );

  const copyCode = async () => {
    if (await copyText(code)) toast.success("Kod skopiowany");
    else toast.error("Nie udało się skopiować. Zaznacz kod i skopiuj ręcznie.");
  };

  return (
    <div className="h-full space-y-6 overflow-y-auto p-4">
      <section className="space-y-2 rounded-lg bg-secondary p-4 text-secondary-foreground">
        <h2 className="text-sm">Kod do grupy</h2>
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-2xl font-semibold tracking-wider select-all">
            {code}
          </p>
          <Button variant="outline" size="sm" onClick={copyCode}>
            <Copy /> Kopiuj
          </Button>
        </div>
        <p className="text-sm">
          Każdy, kto ma kod, może dołączyć w zakładce „Grupy”.
        </p>
      </section>

      <ul className="space-y-3">
        {group.members.map((member) => (
          <li key={member.id} className="flex items-center gap-3">
            <UserAvatar name={member.name} image={member.profile_image} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {member.name}
                {member.id === user?.id && " (Ty)"}
              </p>
              {member.id === group.owner_id && (
                <p className="text-sm text-muted-foreground">Prowadzi grupę</p>
              )}
            </div>
            {isOwner && member.id !== user?.id && (
              <Button
                variant="ghost"
                size="icon-sm"
                title="Usuń z grupy"
                aria-label={`Usuń z grupy: ${member.name}`}
                onClick={() => setToRemove(member)}
                className="text-muted-foreground"
              >
                <UserMinus />
              </Button>
            )}
          </li>
        ))}
      </ul>

      <Button
        variant="outline"
        className="w-full text-destructive"
        disabled={leave.isPending}
        onClick={() => setIsLeaving(true)}
      >
        {isOwner ? "Usuń grupę" : "Opuść grupę"}
      </Button>

      <ConfirmDialog
        open={toRemove !== null}
        onClose={() => setToRemove(null)}
        onConfirm={() => toRemove && remove.mutate(toRemove.id)}
        title={`Usunąć z grupy: ${toRemove?.name}?`}
        description="Kod grupy też się zmieni, żeby ta osoba nie mogła wrócić."
        confirmLabel="Usuń z grupy"
        destructive
      />
      <ConfirmDialog
        open={isLeaving}
        onClose={() => setIsLeaving(false)}
        onConfirm={() => leave.mutate()}
        title={isOwner ? "Usunąć grupę?" : "Opuścić grupę?"}
        description={
          isOwner
            ? "Wszyscy stracą wspólną trasę, rozmowę i plan. Tego nie da się cofnąć."
            : "Możesz wrócić, jeśli znasz kod grupy."
        }
        confirmLabel={isOwner ? "Usuń grupę" : "Opuść grupę"}
        destructive
      />
    </div>
  );
};

export default GroupMembers;
