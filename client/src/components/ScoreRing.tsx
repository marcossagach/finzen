interface ScoreRingProps {
  value: number; // 0-100
  size?: number;
  label?: string;
  sublabel?: string;
}

/**
 * Anel de progresso SVG — elemento de assinatura do FinZen.
 * A cor muda conforme a faixa do score.
 */
export function ScoreRing({ value, size = 160, label, sublabel }: ScoreRingProps) {
  const stroke = size * 0.09;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circ - (clamped / 100) * circ;

  const color =
    clamped >= 80 ? 'hsl(var(--primary))'
    : clamped >= 60 ? 'hsl(var(--secondary))'
    : clamped >= 40 ? 'hsl(var(--warning))'
    : 'hsl(var(--destructive))';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out, stroke .4s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold leading-none">{Math.round(clamped)}</span>
        {label && <span className="mt-1 text-xs font-medium text-muted-foreground">{label}</span>}
        {sublabel && <span className="text-[11px] text-muted-foreground">{sublabel}</span>}
      </div>
    </div>
  );
}
