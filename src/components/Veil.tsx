/** Voile « ? » posé sur une vue pendant un quiz. */
export default function Veil({ show, label }: { show?: boolean; label: string }) {
  if (!show) return null;
  return (
    <div className="veil" role="img" aria-label={`${label} : masqué pour la question`}>
      <span aria-hidden="true">?</span>
    </div>
  );
}
