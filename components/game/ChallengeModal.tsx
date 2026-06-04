'use client';

import { motion } from 'framer-motion';
import { Player, Claim } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { SpiceChip } from '@/components/game/SpiceChip';

interface Props {
  players: Player[];
  currentPlayerIndex: number;
  lastClaim: Claim;
  isLastCard?: boolean;
  onChallenge: (challengerIndex: number, type: 'spice' | 'number') => void;
  onNoChallenge: () => void;
}

export function ChallengeModal({ players, currentPlayerIndex, lastClaim, isLastCard, onChallenge, onNoChallenge }: Props) {
  const playedBy = players[currentPlayerIndex];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-5"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-sm rounded-3xl p-6"
        style={{ background: '#0f1320', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* Header */}
        <div className="mb-6 text-center">
          {isLastCard && (
            <div className="mb-2 text-2xl">🏆</div>
          )}
          <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-red-400">
            {isLastCard ? 'Poslednja karta!' : 'Objava'}
          </div>
          <div className="text-lg font-bold text-white">
            {playedBy.name} objavljuje
          </div>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-3xl font-black text-white">{lastClaim.value}</span>
            <SpiceChip spice={lastClaim.spice} size="lg" />
          </div>
        </div>

        {/* Challenge buttons for each other player */}
        <div className="space-y-2 mb-4">
          <p className="text-xs font-medium uppercase tracking-wider text-white/40 text-center mb-3">
            Ko izaziva?
          </p>
          {players.map((p, i) => {
            if (i === currentPlayerIndex) return null;
            return (
              <div key={p.id} className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="mb-2 text-sm font-semibold text-white">{p.name}</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onChallenge(i, 'number')}
                    className="flex-1 rounded-xl py-2 text-xs font-bold transition-all hover:bg-orange-500/20"
                    style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.3)', color: '#fb923c' }}
                  >
                    Nije {lastClaim.value}!
                  </button>
                  <button
                    onClick={() => onChallenge(i, 'spice')}
                    className="flex-1 rounded-xl py-2 text-xs font-bold transition-all hover:bg-red-500/20"
                    style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}
                  >
                    Nije začin!
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* No challenge */}
        <Button variant="ghost" fullWidth onClick={onNoChallenge} className="!text-white/50">
          {isLastCard ? 'Ne izazivam' : 'Nastavi'}
        </Button>
      </motion.div>
    </motion.div>
  );
}
