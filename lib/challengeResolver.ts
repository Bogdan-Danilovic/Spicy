import { Card, Claim, ChallengeOutcome } from '@/lib/types';

export function resolveChallenge(
  topCard: Card,
  claim: Claim,
  challenged: 'spice' | 'number'
): ChallengeOutcome {
  // Joker_spice has no spice → challenger wins on spice challenge
  if (topCard.type === 'joker_spice' && challenged === 'spice') return 'challenger_wins';
  // Joker_number has no number → challenger wins on number challenge
  if (topCard.type === 'joker_number' && challenged === 'number') return 'challenger_wins';

  if (challenged === 'spice') {
    return topCard.spice !== claim.spice ? 'challenger_wins' : 'player_wins';
  } else {
    return topCard.value !== claim.value ? 'challenger_wins' : 'player_wins';
  }
}
