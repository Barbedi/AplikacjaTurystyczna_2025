import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

const EmptyState = ({
  icon: Icon,
  title,
  description,
  children,
}: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
    <Icon className="size-8 text-primary" strokeWidth={1.5} aria-hidden />
    <p className="mt-1 font-medium">{title}</p>
    {description && (
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
    )}
    {children && <div className="mt-3">{children}</div>}
  </div>
);

export default EmptyState;
