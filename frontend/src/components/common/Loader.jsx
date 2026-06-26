export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 text-text-secondary text-sm py-10 justify-center">
      <span className="h-2 w-2 rounded-full bg-accent animate-pulse_slow" />
      <span className="h-2 w-2 rounded-full bg-accent animate-pulse_slow [animation-delay:0.2s]" />
      <span className="h-2 w-2 rounded-full bg-accent animate-pulse_slow [animation-delay:0.4s]" />
      <span>{label}</span>
    </div>
  );
}
