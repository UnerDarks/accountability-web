interface Props {
  value: number
}

export function ProgressBar({ value }: Props) {
  const progress = Math.min(Math.max(value, 0), 100)

  return (
    <div className="relative w-32">
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="relative h-full rounded-full bg-linear-to-r from-blue-500 to-blue-400"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute top-1/2 right-0 h-2 w-2 -translate-y-1/2 rounded-full bg-blue-400 opacity-70 blur-sm" />

          <div className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2">
            <span className="particle p1" />
            <span className="particle p2" />
            <span className="particle p3" />
            <span className="particle p4" />
            <span className="particle p5" />
          </div>
        </div>
      </div>
    </div>
  )
}