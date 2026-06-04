import { Card, Spice } from '@/lib/types';
import { shuffleArray, generateId } from '@/lib/utils';

// DOSTA card position from top of remaining deck after dealing, per player count.
// These match the arrow markings on the physical card.
const DOSTA_POSITION: Record<number, number> = {
  2: 20,
  3: 24,
  4: 28,
  5: 32,
  6: 36,
};

function createSpicyCards(): Card[] {
  const spices: Spice[] = ['chili', 'wasabi', 'pepper'];
  const cards: Card[] = [];

  // 3 copies of each spice×value (90 cards)
  for (const spice of spices) {
    for (let value = 1; value <= 10; value++) {
      for (let copy = 0; copy < 3; copy++) {
        cards.push({ id: generateId(), type: 'spicy', spice, value });
      }
    }
  }

  // 2 extra to reach 92 spicy total: chili_5 and wasabi_5 get a 4th copy
  cards.push({ id: generateId(), type: 'spicy', spice: 'chili', value: 5 });
  cards.push({ id: generateId(), type: 'spicy', spice: 'wasabi', value: 5 });

  return cards; // 92 spicy cards
}

function createJokers(): Card[] {
  const jokers: Card[] = [];
  for (let i = 0; i < 3; i++) jokers.push({ id: generateId(), type: 'joker_spice' });
  for (let i = 0; i < 5; i++) jokers.push({ id: generateId(), type: 'joker_number' });
  return jokers; // 8 jokers
}

export function createAndDeal(playerCount: number): {
  hands: Card[][];
  drawPile: Card[];
} {
  const allCards = shuffleArray([...createSpicyCards(), ...createJokers()]); // 100 cards

  const hands: Card[][] = Array.from({ length: playerCount }, () => []);
  for (let i = 0; i < 6 * playerCount; i++) {
    hands[i % playerCount].push(allCards[i]);
  }

  const remaining = allCards.slice(6 * playerCount); // remaining deck

  const enoughCard: Card = { id: generateId(), type: 'enough' };
  const pos = Math.min(DOSTA_POSITION[playerCount] ?? 25, remaining.length);
  const drawPile = [...remaining.slice(0, pos), enoughCard, ...remaining.slice(pos)];

  return { hands, drawPile };
}
