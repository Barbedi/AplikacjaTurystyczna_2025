interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Tytuł ekranu z miejscem na przyciski. */
const PageHeader = ({ title, description, children }: PageHeaderProps) => (
  <header className="flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      <h1 className="font-lora text-3xl font-semibold text-balance break-words">
        {title}
      </h1>
      {description && (
        <p className="mt-1 max-w-prose text-muted-foreground">{description}</p>
      )}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

export default PageHeader;
