import { useState } from "react";
import { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";

interface GroupFormDialogProps {
  title: string;
  description: string;
  icon: LucideIcon;
  variant?: "default" | "outline";
  label: string;
  placeholder: string;
  maxLength: number;
  submitLabel: string;
  submit: (value: string) => Promise<{ data: { id: number } }>;
  error: (status?: number) => string;
}

/** Jedno pole i przejście do grupy: nowa nazwa albo kod. */
const GroupFormDialog = ({
  title,
  description,
  icon: Icon,
  variant = "default",
  label,
  placeholder,
  maxLength,
  submitLabel,
  submit,
  error,
}: GroupFormDialogProps) => {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const save = useAction(() => submit(value.trim()), {
    error,
    invalidate: [keys.groups],
    onSuccess: ({ data }) => navigate(`/dashboard/groups/${data.id}`),
  });

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant}>
          <Icon /> {title}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="group-field">{label}</Label>
            <Input
              id="group-field"
              autoComplete="off"
              placeholder={placeholder}
              maxLength={maxLength}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!value.trim() || save.isPending}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default GroupFormDialog;
