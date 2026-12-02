import { useEffect, useState } from 'react';

import { fetchGuide } from './guides.api';
import type { GuideRecord } from './guides.types';

export function useGuideDetailViewModel(id: number) {
  const [guide, setGuide] = useState<GuideRecord | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchGuide(id)
      .then((result) => !cancelled && setGuide(result))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { guide, error };
}
