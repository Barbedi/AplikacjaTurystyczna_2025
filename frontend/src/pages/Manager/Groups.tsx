import { KeyRound, Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import GroupFormDialog from "@/components/groups/GroupFormDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { Badge } from "@/components/ui/badge";
import { useGroups } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";
import groupsService from "@/services/groups.service";
import { plural } from "@/utils/labels";

const Groups = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Grupy"
        description="Zaplanujcie razem trasę i ustalcie szczegóły wyjścia."
      >
        <GroupFormDialog
          title="Dołącz kodem"
          description="Kod dostaniesz od osoby, która jest już w grupie."
          icon={KeyRound}
          variant="outline"
          label="Kod grupy"
          placeholder="np. ABCD-2345"
          maxLength={20}
          submitLabel="Dołącz"
          submit={groupsService.join}
          error={(status) =>
            status === 404
              ? "Nie ma grupy z takim kodem"
              : status === 429
                ? "Zbyt wiele prób, spróbuj za minutę"
                : "Nie udało się dołączyć do grupy"
          }
        />
        <GroupFormDialog
          title="Nowa grupa"
          description="Po utworzeniu dostaniesz kod, którym zaprosisz innych."
          icon={Plus}
          label="Nazwa grupy"
          placeholder="np. Babia Góra w maju"
          maxLength={100}
          submitLabel="Utwórz grupę"
          submit={groupsService.create}
          error={() => "Nie udało się utworzyć grupy"}
        />
      </PageHeader>
      <QueryView
        query={useGroups()}
        empty={
          <EmptyState
            icon={Users}
            title="Nie masz jeszcze żadnej grupy"
            description="Utwórz własną albo wpisz kod, który ktoś Ci podał."
          />
        }
      >
        {(groups) => (
          <div className="space-y-3">
            {groups.map(({ id, name, owner_id, member_count, unread }) => (
              <Link
                key={id}
                to={`/dashboard/groups/${id}`}
                className="flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors outline-none hover:border-ring focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="min-w-0 flex-1">
                  <h2 className="font-lora text-lg font-semibold break-words">
                    {name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {member_count}{" "}
                    {plural(member_count, "osoba", "osoby", "osób")}
                    {owner_id === user?.id && ", Twoja grupa"}
                  </p>
                </div>
                {unread > 0 && (
                  <Badge>
                    {unread} {plural(unread, "nowa", "nowe", "nowych")}
                  </Badge>
                )}
              </Link>
            ))}
          </div>
        )}
      </QueryView>
    </div>
  );
};

export default Groups;
