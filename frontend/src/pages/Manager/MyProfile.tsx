import { useRef, useState } from "react";
import { Camera, Footprints } from "lucide-react";
import { toast } from "sonner";
import { CurrentUser } from "@/assets/Data";
import CrownProgress from "@/components/panel/CrownProgress";
import EmptyState from "@/components/panel/EmptyState";
import PagePagination from "@/components/panel/PagePagination";
import QueryView from "@/components/panel/QueryView";
import Stat from "@/components/panel/Stat";
import UserAvatar from "@/components/panel/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActivities, useStatistics } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth, { refreshSession } from "@/hooks/useAuth";
import usePage from "@/hooks/usePage";
import filesService from "@/services/files.service";
import usersService from "@/services/user.service";
import { getActivity } from "@/utils/activity";
import { formatDate, timeAgo } from "@/utils/format";
import { experienceLabels, fitnessLabels } from "@/utils/labels";
import { MAX_PHOTO_BYTES } from "@/utils/photo";

const AvatarUpload = ({ user }: { user: CurrentUser }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useAction(
    async (file: File) => {
      const { data } = await filesService.upload(file);
      await usersService.updateImg(user.id, data.file.filename);
      await refreshSession();
    },
    { success: "Zdjęcie zmienione", error: "Nie udało się zmienić zdjęcia" },
  );

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      toast.warning("Zdjęcie może mieć najwyżej 5 MB");
      return;
    }
    upload.mutate(file);
  };

  return (
    <div className="relative w-fit">
      <UserAvatar
        name={user.name}
        image={user.profile_image}
        className="size-28 border-4 border-card text-4xl"
      />
      <Button
        size="icon"
        variant="secondary"
        aria-label="Zmień zdjęcie profilowe"
        title="Zmień zdjęcie profilowe"
        disabled={upload.isPending}
        onClick={() => fileInput.current?.click()}
        className="absolute right-0 bottom-0 rounded-full border-2 border-card"
      >
        <Camera />
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
};

interface LevelSelectProps {
  id: string;
  label: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}

const LevelSelect = ({
  id,
  label,
  options,
  value,
  onChange,
}: LevelSelectProps) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Wybierz" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(options).map(([key, name]) => (
          <SelectItem key={key} value={key}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const ProfileForm = ({ user }: { user: CurrentUser }) => {
  const saved = {
    name: user.name,
    level_of_experience: user.level_of_experience ?? "",
    fitness_level: user.fitness_level ?? "",
  };
  const [form, setForm] = useState(saved);
  const isChanged = JSON.stringify(form) !== JSON.stringify(saved);
  const save = useAction(
    async () => {
      await usersService.update(user.id, { ...user, ...form });
      await refreshSession();
    },
    { success: "Profil zapisany", error: "Nie udało się zapisać profilu" },
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
      className="space-y-5 rounded-xl border bg-card p-5"
    >
      <div>
        <h2 className="font-lora text-xl font-semibold">Dane i kondycja</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Na podstawie doświadczenia i kondycji dobieramy proponowane trasy.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Imię i nazwisko</Label>
        <Input
          id="name"
          required
          autoComplete="name"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
      </div>
      <LevelSelect
        id="level_of_experience"
        label="Doświadczenie w górach"
        options={experienceLabels}
        value={form.level_of_experience}
        onChange={(value) => setForm({ ...form, level_of_experience: value })}
      />
      <LevelSelect
        id="fitness_level"
        label="Aktywność fizyczna"
        options={fitnessLabels}
        value={form.fitness_level}
        onChange={(value) => setForm({ ...form, fitness_level: value })}
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={!isChanged || !form.name.trim() || save.isPending}
        >
          {save.isPending ? "Zapisywanie..." : "Zapisz zmiany"}
        </Button>
        {isChanged && (
          <Button type="button" variant="ghost" onClick={() => setForm(saved)}>
            Cofnij
          </Button>
        )}
      </div>
    </form>
  );
};

const ActivityList = () => {
  const [page, setPage] = usePage();
  const activities = useActivities(page);

  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <h2 className="font-lora text-xl font-semibold">Ostatnia aktywność</h2>
      <QueryView
        query={activities}
        empty={
          <EmptyState
            icon={Footprints}
            title="Tu pojawi się Twoja aktywność"
            description="Nowe trasy, zdobyte szczyty, polubienia i komentarze."
          />
        }
      >
        {({ data, totalPages }) => (
          <>
            <ol>
              {data.map((activity) => {
                const { icon: Icon, label } = getActivity(activity.action_type);
                return (
                  <li
                    key={activity.id}
                    className="group relative flex gap-3 pb-5 last:pb-0"
                  >
                    <span
                      aria-hidden
                      className="absolute top-9 bottom-0 left-4 w-px bg-border group-last:hidden"
                    />
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 text-sm">
                      <p className="font-medium break-words">
                        {activity.target_name}
                      </p>
                      <p className="text-muted-foreground">
                        {label},{" "}
                        <time
                          dateTime={activity.created_at}
                          title={formatDate(activity.created_at)}
                        >
                          {timeAgo(activity.created_at)}
                        </time>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <PagePagination page={page} pages={totalPages} onChange={setPage} />
          </>
        )}
      </QueryView>
    </section>
  );
};

const MyProfile = () => {
  const { user } = useAuth();
  const { data: statistics } = useStatistics();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-xl border bg-card">
        <img
          src="/assets/img/panel/profile.webp"
          alt=""
          className="h-36 w-full object-cover sm:h-52"
        />
        <div className="-mt-14 flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
          <AvatarUpload user={user} />
          <div className="min-w-0">
            <h1 className="font-lora text-3xl font-semibold break-words">
              {user.name}
            </h1>
            <p className="text-muted-foreground break-words">
              {user.email}
              {user.created_at && `, konto od ${formatDate(user.created_at)}`}
            </p>
          </div>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Zdobyte szczyty" value={statistics?.allUserPeaks ?? "—"} />
        <Stat
          label="Utworzone trasy"
          value={statistics?.allUserTrails ?? "—"}
        />
        <Stat
          label="Udostępnione trasy"
          value={statistics?.allUserTrailsShared ?? "—"}
        />
        <Stat
          label="Ostatni szczyt"
          value={statistics?.lastPeak?.name ?? "—"}
        />
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <ProfileForm user={user} />
          <section className="space-y-5 rounded-xl border bg-card p-5">
            <h2 className="font-lora text-xl font-semibold">Korony gór</h2>
            <CrownProgress
              title="Korona Gór Polski"
              to="/dashboard/crown-peaks/crown-poland"
              crown={statistics?.crowns.kgp}
            />
            <CrownProgress
              title="Korona Beskidu Sądeckiego"
              to="/dashboard/crown-peaks/crown-beskid"
              crown={statistics?.crowns.kbs}
            />
          </section>
        </div>
        <ActivityList />
      </div>
    </div>
  );
};

export default MyProfile;
