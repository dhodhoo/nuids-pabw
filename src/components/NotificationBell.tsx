import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { api } from '../core/api';

interface Props {
  to: string;
}

// Lonceng notifikasi di AppBar (dipakai semua peran lewat AppLayout):
// menampilkan jumlah notifikasi belum dibaca dan memuat ulang tiap pindah halaman.
export function NotificationBell({ to }: Props) {
  const [jumlah, setJumlah] = useState(0);
  const location = useLocation();

  useEffect(() => {
    let aktif = true;
    api<{ belumDibaca: number }>('/notifikasi?belumDibaca=true')
      .then((res) => {
        if (aktif) setJumlah(res.belumDibaca);
      })
      .catch(() => {
        // biarkan 0 jika gagal memuat; halaman notifikasi tetap bisa dibuka
      });
    return () => {
      aktif = false;
    };
  }, [location.pathname]);

  return (
    <Link
      to={to}
      className="iconbtn iconbtn--badge"
      aria-label={jumlah > 0 ? `Notifikasi, ${jumlah} belum dibaca` : 'Notifikasi'}
    >
      <Bell size={20} aria-hidden="true" />
      {jumlah > 0 ? <span className="iconbtn__count">{jumlah > 9 ? '9+' : jumlah}</span> : null}
    </Link>
  );
}
