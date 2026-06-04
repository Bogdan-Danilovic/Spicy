import { GameState, Player, Card, Claim, PlayerSetup } from '@/lib/types';
import { createAndDeal } from '@/lib/cardFactory';
import { resolveChallenge } from '@/lib/challengeResolver';
import { determineWinner } from '@/lib/scoring';
import { generateId } from '@/lib/utils';

export type GameAction =
  | { type: 'REVEAL_HAND' }
  | { type: 'PLAY_CARD'; cardId: string; claim: Claim }
  | { type: 'PASS' }
  | { type: 'CHALLENGE'; challengerIndex: number; challengeType: 'spice' | 'number' }
  | { type: 'NO_CHALLENGE' }
  | { type: 'CONFIRM_RESULT' }
  | { type: 'COLLECT_TROPHY' }
  | { type: 'RESTART' };

export function createInitialState(setups: PlayerSetup[]): GameState {
  const { hands, drawPile } = createAndDeal(setups.length);
  const players: Player[] = setups.map((s, i) => ({
    id: s.id,
    name: s.name,
    hand: hands[i],
    wonCards: [],
    trophies: 0,
  }));

  return {
    players,
    drawPile,
    pile: [],
    lastClaim: null,
    isFirstOnPile: true,
    currentPlayerIndex: 0,
    trophiesLeft: 3,
    phase: 'handoff',
    challengeResult: null,
    lastCardPlayerIndex: null,
    lastCardChallengeWon: null,
    winner: null,
  };
}

// Draws one card; returns { newState, drawnCard, gameEnded }
function drawOne(state: GameState, playerIndex: number): { state: GameState; card: Card; gameEnded: boolean } {
  const [card, ...rest] = state.drawPile;
  if (card.type === 'enough') {
    const winner = determineWinner(state.players);
    return {
      state: { ...state, drawPile: rest, phase: 'end', winner },
      card,
      gameEnded: true,
    };
  }
  const players = state.players.map((p, i) =>
    i === playerIndex ? { ...p, hand: [...p.hand, card] } : p
  );
  return { state: { ...state, drawPile: rest, players }, card, gameEnded: false };
}

// Draws N cards for a player; stops early if DOSTA found
function drawMany(state: GameState, playerIndex: number, count: number): { state: GameState; gameEnded: boolean } {
  let s = state;
  for (let i = 0; i < count; i++) {
    const result = drawOne(s, playerIndex);
    s = result.state;
    if (result.gameEnded) return { state: s, gameEnded: true };
  }
  return { state: s, gameEnded: false };
}

function nextPlayerIndex(state: GameState): number {
  return (state.currentPlayerIndex + 1) % state.players.length;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {

    case 'REVEAL_HAND': {
      if (state.phase !== 'handoff') return state;
      return { ...state, phase: 'playing' };
    }

    case 'PLAY_CARD': {
      if (state.phase !== 'playing') return state;
      const player = state.players[state.currentPlayerIndex];
      const cardIndex = player.hand.findIndex((c) => c.id === action.cardId);
      if (cardIndex === -1) return state;

      const card = player.hand[cardIndex];
      const newHand = player.hand.filter((_, i) => i !== cardIndex);
      const newPile = [...state.pile, card];
      const players = state.players.map((p, i) =>
        i === state.currentPlayerIndex ? { ...p, hand: newHand } : p
      );

      const base: GameState = {
        ...state,
        players,
        pile: newPile,
        lastClaim: action.claim,
        isFirstOnPile: false,
        challengeResult: null,
      };

      // Last card scenario
      if (newHand.length === 0) {
        return {
          ...base,
          phase: 'last_card_window',
          lastCardPlayerIndex: state.currentPlayerIndex,
          lastCardChallengeWon: null,
        };
      }

      return { ...base, phase: 'challenge_window' };
    }

    case 'PASS': {
      if (state.phase !== 'playing') return state;
      const { state: afterDraw, gameEnded } = drawOne(state, state.currentPlayerIndex);
      if (gameEnded) return afterDraw;
      return {
        ...afterDraw,
        currentPlayerIndex: nextPlayerIndex(afterDraw),
        phase: 'handoff',
      };
    }

    case 'CHALLENGE': {
      if (state.phase !== 'challenge_window' && state.phase !== 'last_card_window') return state;
      if (!state.lastClaim || state.pile.length === 0) return state;

      const topCard = state.pile[state.pile.length - 1];
      const cardPlayerIndex = state.phase === 'last_card_window'
        ? (state.lastCardPlayerIndex ?? state.currentPlayerIndex)
        : state.currentPlayerIndex;

      const outcome = resolveChallenge(topCard, state.lastClaim, action.challengeType);
      const winnerIndex = outcome === 'challenger_wins' ? action.challengerIndex : cardPlayerIndex;
      const loserIndex = outcome === 'challenger_wins' ? cardPlayerIndex : action.challengerIndex;
      const pileCardsCount = state.pile.length;

      // Winner takes pile, loser draws 2
      let newState: GameState = {
        ...state,
        challengeResult: {
          topCard,
          challengeType: action.challengeType,
          outcome,
          challengerIndex: action.challengerIndex,
          playerIndex: cardPlayerIndex,
          winnerIndex,
          loserIndex,
          pileCardsCount,
        },
        phase: 'challenge_result',
      };

      // Give pile cards to winner
      const pileCards = [...state.pile];
      newState = {
        ...newState,
        players: newState.players.map((p, i) =>
          i === winnerIndex ? { ...p, wonCards: [...p.wonCards, ...pileCards] } : p
        ),
        pile: [],
      };

      // Loser draws 2
      const drawResult = drawMany(newState, loserIndex, 2);
      newState = drawResult.state;
      if (drawResult.gameEnded) return newState;

      // Loser starts new pile, isFirstOnPile reset
      newState = {
        ...newState,
        currentPlayerIndex: loserIndex,
        isFirstOnPile: true,
        lastClaim: null,
      };

      // For last_card challenges, track result for trophy decision
      if (state.phase === 'last_card_window') {
        newState = {
          ...newState,
          lastCardChallengeWon: outcome === 'player_wins',
        };
      }

      return newState;
    }

    case 'NO_CHALLENGE': {
      if (state.phase === 'challenge_window') {
        return {
          ...state,
          currentPlayerIndex: nextPlayerIndex(state),
          phase: 'handoff',
        };
      }

      if (state.phase === 'last_card_window') {
        // No one challenged → player earns trophy
        return {
          ...state,
          lastCardChallengeWon: null,
          phase: 'trophy',
        };
      }

      return state;
    }

    case 'CONFIRM_RESULT': {
      if (state.phase !== 'challenge_result') return state;

      // If this was a last_card challenge, decide trophy
      const isLastCard = state.lastCardPlayerIndex !== null && state.lastCardChallengeWon !== null;
      if (isLastCard) {
        if (state.lastCardChallengeWon) {
          // Player who played last card won challenge → gets trophy
          return { ...state, phase: 'trophy' };
        } else {
          // Player lost challenge → no trophy, game continues (loser is already currentPlayerIndex)
          return {
            ...state,
            phase: 'handoff',
            lastCardPlayerIndex: null,
            lastCardChallengeWon: null,
          };
        }
      }

      // Normal challenge result: loser starts new pile
      return { ...state, phase: 'handoff' };
    }

    case 'COLLECT_TROPHY': {
      if (state.phase !== 'trophy') return state;
      const trophyPlayerIndex = state.lastCardPlayerIndex ?? state.currentPlayerIndex;
      let players = state.players.map((p, i) =>
        i === trophyPlayerIndex ? { ...p, trophies: p.trophies + 1 } : p
      );
      const trophiesLeft = state.trophiesLeft - 1;
      const trophyPlayer = players[trophyPlayerIndex];

      // Auto-win: 2 trophies
      if (trophyPlayer.trophies >= 2) {
        return { ...state, players, trophiesLeft, phase: 'end', winner: trophyPlayer };
      }

      // All trophies distributed
      if (trophiesLeft === 0) {
        const winner = determineWinner(players);
        return { ...state, players, trophiesLeft, phase: 'end', winner };
      }

      // Draw 6 new cards
      let newState: GameState = {
        ...state,
        players,
        trophiesLeft,
        challengeResult: null,
        lastCardPlayerIndex: null,
        lastCardChallengeWon: null,
      };

      const drawResult = drawMany(newState, trophyPlayerIndex, 6);
      newState = drawResult.state;
      if (drawResult.gameEnded) return newState;

      // Trophy player starts next turn
      return {
        ...newState,
        currentPlayerIndex: trophyPlayerIndex,
        phase: 'handoff',
      };
    }

    case 'RESTART': {
      return createInitialState(
        state.players.map((p) => ({ id: generateId(), name: p.name }))
      );
    }

    default:
      return state;
  }
}
