export type Spice = 'chili' | 'wasabi' | 'pepper';
export type CardType = 'spicy' | 'joker_spice' | 'joker_number' | 'enough';

export interface Card {
  id: string;
  type: CardType;
  spice?: Spice;
  value?: number;
}

export interface Claim {
  spice: Spice;
  value: number; // 1–10
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  wonCards: Card[];
  trophies: number;
}

export type GamePhase =
  | 'handoff'
  | 'playing'
  | 'challenge_window'
  | 'challenge_result'
  | 'last_card_window'
  | 'trophy'
  | 'end';

export type ChallengeOutcome = 'challenger_wins' | 'player_wins';

export interface ChallengeResult {
  topCard: Card;
  challengeType: 'spice' | 'number';
  outcome: ChallengeOutcome;
  challengerIndex: number;
  playerIndex: number; // who played the card
  winnerIndex: number;
  loserIndex: number;
  pileCardsCount: number;
}

export interface GameState {
  players: Player[];
  drawPile: Card[];
  pile: Card[]; // pile[pile.length - 1] = top
  lastClaim: Claim | null;
  isFirstOnPile: boolean;
  currentPlayerIndex: number;
  trophiesLeft: number; // 3 → 0
  phase: GamePhase;
  challengeResult: ChallengeResult | null;
  // used for last card trophy logic
  lastCardPlayerIndex: number | null;
  lastCardChallengeWon: boolean | null; // null = no challenge
  winner: Player | null;
}

export interface PlayerSetup {
  id: string;
  name: string;
}
