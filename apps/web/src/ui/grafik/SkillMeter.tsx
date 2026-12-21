const SKILL_MAX = 20;

/** Twenty-block skill gauge; the number next to it carries the value. */
export function SkillMeter({ value, label }: { value: number; label: string }) {
  return (
    <span className="g-meter">
      <span className="g-meter-label">{label}</span>
      <span className="g-meter-blocks" aria-hidden>
        {Array.from({ length: SKILL_MAX }, (_, k) => (
          <i key={k} data-on={k < value || undefined} />
        ))}
      </span>
      <b className="mono">
        {value}/{SKILL_MAX}
      </b>
    </span>
  );
}
