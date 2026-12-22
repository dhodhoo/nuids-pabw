// Garis acuan hanya ilustrasi. Nilai resmi dan z-score harus datang dari backend.
const umur = [12, 14, 16, 18];
const median = [75.7, 78, 80.2, 82.3];
const sd = [2.4, 2.5, 2.7, 2.8];
const x = (i) => 40 + i * 90;
const y = (v) => 210 - (v - 66) * 8;
const garis = (arr) => arr.map((v, i) => `${x(i)},${y(v)}`).join(' ');

export default function GrowthChart({ data }) {
  return (
    <figure>
      <svg viewBox="0 0 340 235" role="img" aria-label="Grafik tinggi menurut umur, rinciannya ada di tabel riwayat">
        {[-3, -2, 0, 2, 3].map((k) => (
          <polyline key={k} className={`sd${Math.abs(k)}`} points={garis(median.map((m, i) => m + k * sd[i]))} />
        ))}
        <polyline className="anak" points={garis(data.map((d) => d.tb))} />
        {data.map((d, i) => <circle key={i} cx={x(i)} cy={y(d.tb)} r="4" />)}
        {umur.map((u, i) => <text key={u} x={x(i)} y="230">{u} bln</text>)}
        {[70, 75, 80, 85].map((v) => <text key={v} x="14" y={y(v)}>{v}</text>)}
      </svg>
      <figcaption className="muted">TB (cm). Biru: anak. Hijau: median. Putus-putus: ±2 dan ±3 SD (ilustrasi).</figcaption>
    </figure>
  );
}
