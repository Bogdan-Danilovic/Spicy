'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlayerSetup } from '@/lib/types';
import { GameScreen } from '@/components/GameScreen';

export default function GamePage() {
  const router = useRouter();
  const [setups, setSetups] = useState<PlayerSetup[] | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('spicy_setups');
      if (!raw) { router.replace('/'); return; }
      const parsed: PlayerSetup[] = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length < 2) { router.replace('/'); return; }
      setSetups(parsed);
    } catch {
      router.replace('/');
    }
  }, [router]);

  if (!setups) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="text-white/40 text-sm">Učitavanje...</div>
      </div>
    );
  }

  return <GameScreen setups={setups} />;
}
