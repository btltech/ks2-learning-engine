/**
 * Off unless the build sets it. The leaderboard shows children's names, ages and
 * scores to every signed-in user, and scores are still calculated in the browser.
 */
export const LEADERBOARD_ENABLED = (import.meta as any).env?.VITE_ENABLE_LEADERBOARD === 'true';
