import { useState } from "react";
import { Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Group } from "@/assets/Data";
import GroupChat from "@/components/groups/GroupChat";
import GroupMembers from "@/components/groups/GroupMembers";
import GroupRoute from "@/components/groups/GroupRoute";
import GroupTasks from "@/components/groups/GroupTasks";
import EmptyState from "@/components/panel/EmptyState";
import QueryView from "@/components/panel/QueryView";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isNotFound, useGroup } from "@/hooks/queries";

const MESSAGES_STEP = 50;
const MAX_MESSAGES = 1000;

interface GroupViewProps {
  group: Group;
  onShowOlder: () => void;
}

/** Po lewej wspólna trasa, po prawej rozmowa, plan i osoby. */
const GroupView = ({ group, onShowOlder }: GroupViewProps) => {
  const toDo = group.tasks.filter(({ done }) => !done).length;

  return (
    <div className="lg:grid lg:h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,1fr)_24rem]">
      <GroupRoute group={group} />
      <div className="flex h-[80svh] min-h-0 flex-col border-t bg-card lg:h-auto lg:border-t-0 lg:border-l">
        <h1 className="px-4 pt-4 font-lora text-2xl font-semibold break-words">
          {group.name}
        </h1>
        <Tabs defaultValue="chat" className="min-h-0 flex-1 gap-0">
          <TabsList className="mx-4 my-3 w-auto">
            <TabsTrigger value="chat">Rozmowa</TabsTrigger>
            <TabsTrigger value="plan">
              Plan{toDo > 0 && ` (${toDo})`}
            </TabsTrigger>
            <TabsTrigger value="members">
              Osoby ({group.members.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="chat" className="min-h-0 border-t">
            <GroupChat group={group} onShowOlder={onShowOlder} />
          </TabsContent>
          <TabsContent value="plan" className="min-h-0 border-t">
            <GroupTasks group={group} />
          </TabsContent>
          <TabsContent value="members" className="min-h-0 border-t">
            <GroupMembers group={group} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const GroupPage = () => {
  const id = Number(useParams<{ id: string }>().id);
  const [messages, setMessages] = useState(MESSAGES_STEP);
  const query = useGroup(id, messages);

  // Także z danymi w pamięci: ktoś mógł właśnie usunąć grupę albo tę osobę.
  if (isNotFound(query.error)) {
    return (
      <div className="p-4 md:p-6">
        <EmptyState
          icon={Users}
          title="Nie masz dostępu do tej grupy"
          description="Grupa została usunięta albo już do niej nie należysz."
        >
          <Button asChild variant="outline">
            <Link to="/dashboard/groups">Wróć do grup</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }
  if (!query.data) {
    return (
      <div className="p-4 md:p-6">
        <QueryView query={query}>{() => null}</QueryView>
      </div>
    );
  }
  return (
    <GroupView
      key={query.data.id}
      group={query.data}
      onShowOlder={() =>
        setMessages((count) => Math.min(count + MESSAGES_STEP, MAX_MESSAGES))
      }
    />
  );
};

export default GroupPage;
