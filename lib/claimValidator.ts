import { Claim } from '@/lib/types';

export function isValidClaim(
  claim: Claim,
  lastClaim: Claim | null,
  isFirstOnPile: boolean
): boolean {
  if (isFirstOnPile) {
    return claim.value >= 1 && claim.value <= 3;
  }

  if (!lastClaim) return false;

  // Spice must always be the same (including after a reset from 10)
  if (claim.spice !== lastClaim.spice) return false;

  // Normal case: value must be higher
  if (claim.value > lastClaim.value) return true;

  // Reset after 10: allowed values are 1, 2, or 3 with the same spice
  if (lastClaim.value === 10 && claim.value >= 1 && claim.value <= 3) return true;

  return false;
}
