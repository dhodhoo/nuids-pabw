interface Props {
  size?: number
  className?: string
}

// Logo Nuids (gambar nuids-logo.png) di dalam tile putih agar terbaca di tema terang/gelap.
export function Logo({ size = 34, className }: Props) {
  return (
    <span
      className={'sidebar__logo' + (className ? ' ' + className : '')}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img src="/nuids-logo.png" alt="" width={Math.round(size * 0.76)} height={size} />
    </span>
  )
}
