import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { anakApi } from '../../core/endpoints';
import type { ItemAntrean } from '../../core/types';

// Pilihan anak untuk halaman wali (?anak=<id>) + daftar anak milik wali.
export function useWaliAnak() {
  const [search, setSearch] = useSearchParams();
  const [anakList, setAnakList] = useState<ItemAntrean[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await anakApi.daftar();
      setAnakList(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  const idAnak = search.get('anak') ?? anakList[0]?.id ?? '';
  const anak = anakList.find((a) => a.id === idAnak) ?? null;

  function pilihAnak(id: string) {
    const next = new URLSearchParams(search);
    next.set('anak', id);
    setSearch(next, { replace: true });
  }

  return { anakList, anak, idAnak, pilihAnak, loading, error, muat };
}
