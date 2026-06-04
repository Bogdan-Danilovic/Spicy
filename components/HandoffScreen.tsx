'use client';

import { motion } from 'framer-motion';
import { Player } from '@/lib/types';
import { Button } from '@/components/ui/Button';

interface Props {
  player: Player;
  onReveal: () => void;
  trophiesLeft: number;
  pileCount: number;
  drawPileCount: number;
}

export function HandoffScreen({ player, onReveal, trophiesLeft, pileCount, drawPileCount }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-dvh flex-col items-center justify-center px-5"
      style={{ background: '#080b14' }}
    >
      {/* Background orb */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(239,68,68,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-sm text-center">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-red-400/70">Na potezu</div>
          <div
            className="mb-6 inline-block rounded-full px-6 py-3 text-2xl font-black text-white"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)' }}
          >
            {player.name}
          </div>

          {/* Stats strip */}
          <div className="mb-8 flex justify-center gap-4 text-xs text-white/40">
            <span>🏆 {player.trophies} trofeja</span>
            <span>🃏 {player.wonCards.length} osvajenih</span>
            <span>✋ {player.hand.length} u ruci</span>
          </div>

          {/* Game state hint */}
          <div className="mb-8 flex gap-3 justify-center text-xs text-white/30">
            <span>Gomila: {pileCount}</span>
            <span>·</span>
            <span>Špil: {drawPileCount}</span>
            <span>·</span>
            <span>Trofeja: {trophiesLeft}</span>
          </div>

          <p className="mb-6 text-sm text-white/50">
            Predaj uređaj <span className="font-bold text-white">{player.name}</span>,
            zatim otkrijte karte.
          </p>

          <Button
            fullWidth
            onClick={onReveal}
            style={{
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              boxShadow: '0 8px 32px rgba(239,68,68,0.4)',
            }}
            className="!text-white !font-bold !text-base"
          >
            🃏 Otkrij karte
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
