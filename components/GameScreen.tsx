'use client';

import { useReducer, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PlayerSetup } from '@/lib/types';
import { createInitialState, gameReducer } from '@/lib/gameEngine';
import { HandoffScreen } from '@/components/HandoffScreen';
import { PlayingScreen } from '@/components/game/PlayingScreen';
import { ChallengeModal } from '@/components/game/ChallengeModal';
import { ChallengeResultModal } from '@/components/game/ChallengeResultModal';
import { TrophyModal } from '@/components/game/TrophyModal';
import { ScoreBoard } from '@/components/game/ScoreBoard';

interface Props {
  setups: PlayerSetup[];
}

export function GameScreen({ setups }: Props) {
  const [state, dispatch] = useReducer(gameReducer, setups, createInitialState);

  // Persist + restore state across page refresh
  useEffect(() => {
    try {
      sessionStorage.setItem('spicy_game', JSON.stringify(state));
    } catch {}
  }, [state]);

  const currentPlayer = state.players[state.currentPlayerIndex];
  const lastCardPlayer = state.lastCardPlayerIndex !== null
    ? state.players[state.lastCardPlayerIndex]
    : null;

  if (state.phase === 'end') {
    return <ScoreBoard players={state.players} winner={state.winner} dispatch={dispatch} />;
  }

  return (
    <div className="relative min-h-dvh" style={{ background: '#080b14' }}>
      <AnimatePresence mode="wait">
        {state.phase === 'handoff' && (
          <HandoffScreen
            key="handoff"
            player={currentPlayer}
            onReveal={() => dispatch({ type: 'REVEAL_HAND' })}
            trophiesLeft={state.trophiesLeft}
            pileCount={state.pile.length}
            drawPileCount={state.drawPile.length}
          />
        )}

        {state.phase === 'playing' && (
          <PlayingScreen key="playing" state={state} dispatch={dispatch} />
        )}
      </AnimatePresence>

      {/* Modals on top */}
      <AnimatePresence>
        {(state.phase === 'challenge_window' || state.phase === 'last_card_window') && state.lastClaim && (
          <ChallengeModal
            key="challenge"
            players={state.players}
            currentPlayerIndex={
              state.phase === 'last_card_window' && state.lastCardPlayerIndex !== null
                ? state.lastCardPlayerIndex
                : state.currentPlayerIndex
            }
            lastClaim={state.lastClaim}
            isLastCard={state.phase === 'last_card_window'}
            onChallenge={(challengerIndex, type) =>
              dispatch({ type: 'CHALLENGE', challengerIndex, challengeType: type })
            }
            onNoChallenge={() => dispatch({ type: 'NO_CHALLENGE' })}
          />
        )}

        {state.phase === 'challenge_result' && state.challengeResult && (
          <ChallengeResultModal
            key="challenge-result"
            result={state.challengeResult}
            players={state.players}
            onConfirm={() => dispatch({ type: 'CONFIRM_RESULT' })}
          />
        )}

        {state.phase === 'trophy' && lastCardPlayer && (
          <TrophyModal
            key="trophy"
            player={lastCardPlayer}
            trophiesLeft={state.trophiesLeft}
            onCollect={() => dispatch({ type: 'COLLECT_TROPHY' })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
