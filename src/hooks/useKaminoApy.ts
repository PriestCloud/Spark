import { useEffect } from 'react';
import { fetchKaminoApy } from '@/lib/kamino';
import { useSparkStore } from '@/store/sparkStore';
import { APY_POLL_INTERVAL } from '@/lib/constants';

export function useKaminoApy() {
  const setApyData = useSparkStore((s) => s.setApyData);
  const apyData = useSparkStore((s) => s.apyData);

  useEffect(() => {
    const load = async () => {
      const data = await fetchKaminoApy();
      setApyData(data);
    };

    load();
    const id = setInterval(load, APY_POLL_INTERVAL);
    return () => clearInterval(id);
  }, [setApyData]);

  return apyData;
}