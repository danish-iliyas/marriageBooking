export default function StatusBadge({ status }) {
  const label = status?.charAt(0).toUpperCase() + status?.slice(1);
  const className = `badge badge--${status || 'inactive'}`;

  return (
    <span className={className}>
      <span className="badge__dot" />
      {label}
    </span>
  );
}
