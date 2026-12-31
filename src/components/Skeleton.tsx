interface Props {
  height?: number
  width?: string | number
  radius?: number
}

// Placeholder saat data sedang dimuat.
export function Skeleton({ height = 16, width = '100%', radius }: Props) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{ height, width, borderRadius: radius }}
    />
  )
}
