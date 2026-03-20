export function compactNumber(num: number) {
  if (num === 0) return "0"

  const units = ["", "K", "M", "B", "T"]
  const order = Math.min(
    Math.floor(Math.log10(Math.abs(num)) / 3),
    units.length - 1
  )

  const unit = units[order]
  const scaled = num / Math.pow(10, order * 3)

  return scaled.toFixed(1).replace(".0", "") + unit
}
