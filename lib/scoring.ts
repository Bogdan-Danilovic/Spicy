import { Player } from '@/lib/types';

export function calculateScore(player: Player): number {
  return player.trophies * 10 + player.wonCards.length - player.hand.length;
}

export function determineWinner(players: Player[]): Player {
  return players.reduce((best, p) =>
    calculateScore(p) > calculateScore(best) ? p : best
  );
}

export interface PlayerScore {
  player: Player;
  score: number;
  rank: number;
}

export function buildScoreboard(players: Player[]): PlayerScore[] {
  const scored = players.map((p) => ({ player: p, score: calculateScore(p), rank: 0 }));
  scored.sort((a, b) => b.score - a.score);
  scored.forEach((s, i) => { s.rank = i + 1; });
  return scored;
}
