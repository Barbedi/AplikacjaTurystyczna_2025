interface StatProps {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
}

/** Jedna liczba z podpisem. */
const Stat = ({ label, value, detail }: StatProps) => (
  <div className="min-w-0 rounded-xl border bg-card p-4">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="mt-1 text-2xl font-semibold break-words tabular-nums">
      {value}
    </dd>
    {detail && (
      <dd className="mt-0.5 text-sm text-muted-foreground">{detail}</dd>
    )}
  </div>
);

export default Stat;
