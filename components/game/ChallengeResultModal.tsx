'use client';

import { motion } from 'framer-motion';
import { ChallengeResult, Player } from '@/lib/types';
import { CardComponent } from '@/components/game/CardComponent';
import { Button } from '@/components/ui/Button';
import { SpiceChip } from '@/components/game/SpiceChip';

interface Props {
  result: ChallengeResult;
  players: Player[];
  onConfirm: () => void;
}

export function ChallengeResultModal({ result, players, onConfirm }: Props) {
  const winner = players[result.winnerIndex];
  const loser = players[result.loserIndex];
  const challenger = players[result.challengerIndex];
  const cardPlayer = players[result.playerIndex];
  const challengerWon = result.outcome === 'challenger_wins';

  const topCard = result.topCard;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm px-5"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="w-full max-w-sm rounded-3xl p-6 text-center"
        style={{ background: '#0f1320', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* Revealed card */}
        <div className="mb-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">Otkrivena karta</p>
          <div className="flex justify-center">
            <motion.div
              initial={{ rotateY: 180, scale: 0.5 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            >
              <CardComponent card={topCard} faceUp size="lg" />
            </motion.div>
          </div>
          {topCard.type === 'spicy' && topCard.spice && (
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className="text-xl font-black text-white">{topCard.value}</span>
              <SpiceChip spice={topCard.spice} size="md" />
            </div>
          )}
          {topCard.type === 'joker_spice' && <p className="mt-2 text-sm text-white/60">Džoker (začin)</p>}
          {topCard.type === 'joker_number' && <p className="mt-2 text-sm text-white/60">Džoker (broj)</p>}
        </div>

        {/* Challenge type info */}
        <p className="mb-4 text-sm text-white/50">
          {challenger.name} je izazvao{' '}
          <span className="font-semibold text-white">
            {result.challengeType === 'number' ? 'broj' : 'začin'}
          </span>{' '}
          od {cardPlayer.name}
        </p>

        {/* Result */}
        <div
          className="mb-5 rounded-2xl px-4 py-3"
          style={{
            background: challengerWon ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
            border: `1px solid ${challengerWon ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
          }}
        >
          <div className={`text-xl font-black mb-1 ${challengerWon ? 'text-red-400' : 'text-green-400'}`}>
            {challengerWon ? '❌ Uhvaćen blef!' : '✅ Objava tačna!'}
          </div>
          <div className="text-sm text-white/80">
            <span className="font-semibold text-white">{winner.name}</span> pobedio!
          </div>
        </div>

        {/* Consequences */}
        <div className="mb-5 space-y-2 text-sm">
          <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <span className="text-white/60">{winner.name} uzima</span>
            <span className="font-bold text-white">{result.pileCardsCount} karte iz gomile</span>
          </div>
          <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <span className="text-white/60">{loser.name} vuče</span>
            <span className="font-bold text-orange-400">2 karte</span>
          </div>
          <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <span className="text-white/60">Novu gomilu počinje</span>
            <span className="font-bold text-white">{loser.name}</span>
          </div>
        </div>

        <Button fullWidth onClick={onConfirm}
          style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 4px 16px rgba(239,68,68,0.4)' }}>
          Nastavi
        </Button>
      </motion.div>
    </motion.div>
  );
}
