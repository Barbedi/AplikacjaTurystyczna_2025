import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Peaks } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import filesService from "@/services/files.service";
import peaksService from "@/services/peaks.service";
import userPeaksService from "@/services/userpeaks.service";

const emptyPeak = { elevation: "", latitude: "", longitude: "", region: "" };

/** Dodaje zdobyty szczyt: wybrany z listy albo wpisany ręcznie. */
const AddPeakDialog = ({ onClose }: { onClose: () => void }) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<Peaks | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [newPeak, setNewPeak] = useState(emptyPeak);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);

  const search = useDeferredValue(name.trim());
  const { data: results = [], isFetched } = useQuery({
    queryKey: ["peaks", "search", search],
    queryFn: async () =>
      ((await peaksService.searchPeaks(search)).data.data ?? []) as Peaks[],
    enabled: search.length >= 2 && !selected && !isNew,
  });

  const add = useAction(
    async () => {
      const peakId = selected
        ? selected.id
        : (
            await peaksService.create({
              name: name.trim(),
              elevation: Number(newPeak.elevation.replace(",", ".")),
              latitude: Number(newPeak.latitude.replace(",", ".")),
              longitude: Number(newPeak.longitude.replace(",", ".")),
              region: newPeak.region,
            })
          ).data.data.id;
      const filename = photo
        ? (await filesService.uploadPeakImage(photo)).data.file.filename
        : "";
      return userPeaksService.addPeakUsers(
        peakId,
        user!.id,
        description,
        filename,
      );
    },
    {
      success: "Szczyt dodany",
      error: (status) =>
        status === 409
          ? "Ten szczyt jest już na liście"
          : "Nie udało się dodać szczytu",
      invalidate: [keys.userPeaks, keys.statistics, keys.activities, ["peaks"]],
      onSuccess: onClose,
    },
  );

  const newPeakField = (
    field: keyof typeof emptyPeak,
    label: string,
    placeholder: string,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={`peak-${field}`}>{label}</Label>
      <Input
        id={`peak-${field}`}
        required
        inputMode={field === "region" ? "text" : "decimal"}
        placeholder={placeholder}
        value={newPeak[field]}
        onChange={(event) =>
          setNewPeak({ ...newPeak, [field]: event.target.value })
        }
      />
    </div>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dodaj zdobyty szczyt</DialogTitle>
          <DialogDescription>
            Zacznij pisać nazwę i wybierz szczyt z listy.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="peak-name">Nazwa szczytu</Label>
            <Input
              id="peak-name"
              required
              autoComplete="off"
              placeholder="np. Giewont"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSelected(null);
              }}
            />
            {selected && (
              <p className="text-sm text-muted-foreground">
                {selected.elevation} m n.p.m.
                {selected.region && `, ${selected.region}`}
              </p>
            )}
            {!selected && !isNew && search.length >= 2 && isFetched && (
              <ul className="max-h-48 divide-y overflow-y-auto rounded-md border">
                {results.map((peak) => (
                  <li key={peak.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(peak);
                        setName(peak.name);
                      }}
                      className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                    >
                      <span className="font-medium">{peak.name}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {peak.elevation} m
                      </span>
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setIsNew(true)}
                    className="w-full px-3 py-2 text-left text-sm text-primary hover:bg-accent"
                  >
                    Nie ma na liście? Dodaj nowy szczyt „{name.trim()}”
                  </button>
                </li>
              </ul>
            )}
          </div>

          {isNew && !selected && (
            <div className="grid gap-4 sm:grid-cols-2">
              {newPeakField("elevation", "Wysokość (m n.p.m.)", "1895")}
              {newPeakField("region", "Pasmo", "Tatry")}
              {newPeakField("latitude", "Szerokość geograficzna", "49.2509")}
              {newPeakField("longitude", "Długość geograficzna", "19.9340")}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="peak-description">Opis (nieobowiązkowy)</Label>
            <Textarea
              id="peak-description"
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="peak-photo">Zdjęcie (nieobowiązkowe)</Label>
            <Input
              id="peak-photo"
              type="file"
              accept="image/*"
              onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Anuluj
            </Button>
            <Button
              type="submit"
              disabled={(!selected && !isNew) || add.isPending}
            >
              {add.isPending ? "Dodawanie..." : "Dodaj szczyt"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddPeakDialog;
