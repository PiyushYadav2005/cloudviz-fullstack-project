export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      {Icon && <Icon className="h-9 w-9 text-text-muted mb-3" strokeWidth={1.5} />}
      <h3 className="text-text-primary font-display font-medium text-base mb-1">{title}</h3>
      {description && <p className="text-text-secondary text-sm max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
