export interface SM2CardState {
  cardId: string;
  interval: number; // in days
  repetition: number;
  easeFactor: number;
  dueDate: number; // timestamp
}

export type SM2Rating = 'again' | 'hard' | 'good' | 'easy';

/**
 * Calculates next SM-2 spaced repetition parameters.
 * Ratings mapping:
 * - again (1): Complete blackout / incorrect
 * - hard (3): Correct with serious difficulty
 * - good (4): Correct with some hesitation
 * - easy (5): Perfect recall
 */
export function calculateSM2(
  currentState: SM2CardState | undefined,
  rating: SM2Rating
): SM2CardState {
  const now = Date.now();
  let interval = currentState?.interval ?? 0;
  let repetition = currentState?.repetition ?? 0;
  let easeFactor = currentState?.easeFactor ?? 2.5;

  let quality = 4; // default good
  if (rating === 'again') quality = 1;
  else if (rating === 'hard') quality = 3;
  else if (rating === 'good') quality = 4;
  else if (rating === 'easy') quality = 5;

  if (quality < 3) {
    repetition = 0;
    interval = 1;
  } else {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetition += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  // Next due date: interval in days (for testing convenience, 1 day = 24*60*60*1000, or immediate if interval=1 and again)
  const daysInMillis = interval * 24 * 60 * 60 * 1000;
  const dueDate = now + (quality < 3 ? 0 : daysInMillis);

  return {
    cardId: currentState?.cardId || '',
    interval,
    repetition,
    easeFactor,
    dueDate,
  };
}

export function isCardDue(state: SM2CardState | undefined): boolean {
  if (!state) return true; // New cards are due immediately
  return Date.now() >= state.dueDate;
}
