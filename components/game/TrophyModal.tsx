'use client';

import { motion } from 'framer-motion';
import { Player } from '@/lib/types';
import { Button } from '@/components/ui/Button';

interface Props {
  player: Player;
  trophiesLeft: number;
  onCollect: () => void;
}

export function TrophyModal({ player, trophiesLeft, onCollect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm px-5"
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="w-full max-w-sm rounded-3xl p-8 text-center"
        style={{ background: '#0f1320', border: '1px solid rgba(251,191,36,0.3)', boxShadow: '0 20px 60px rgba(251,191,36,0.15)' }}
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-4 text-6xl"
        >
          🏆
        </motion.div>
        <div className="mb-2 text-2xl font-black text-white">{player.name}</div>
        <div className="mb-1 text-sm text-white/60">osvaja trofej!</div>
        <div className="mb-6 text-4xl">
          {'🏆'.repeat(player.trophies + 1)}{'⬜'.repeat(2 - player.trophies)}
        </div>

        {trophiesLeft > 1 && (
          <p className="mb-4 text-xs text-white/40">
            Preostala trofeja: {trophiesLeft - 1} · Vuče 6 novih karata
          </p>
        )}

        {player.trophies + 1 >= 2 && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-4 text-sm font-bold text-yellow-400"
          >
            2 trofeja — automatska pobeda! 🎉
          </motion.p>
        )}

        <Button fullWidth onClick={onCollect}
          style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 4px 16px rgba(245,158,11,0.4)' }}
          className="!text-black font-black">
          {player.trophies + 1 >= 2 ? 'Pogledaj rezultate' : 'Nastavi igru'}
        </Button>
      </motion.div>
    </motion.div>
  );
}
