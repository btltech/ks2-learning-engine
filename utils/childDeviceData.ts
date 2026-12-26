/**
 * Rewards, badges and practice history are kept on the device. When brothers and
 * sisters share one, each child must see only their own.
 *
 * The signed-in child's data stays under its usual keys, where every service
 * expects it. When a different child signs in, it is put away under that child's
 * ID and the new child's is brought back.
 */
const CHILD_KEYS = [
  'ks2_achievements', 'ks2_analytics_data', 'ks2_avatar_state', 'ks2_battle_history', 'ks2_battles',
  'ks2_certificates', 'ks2_challenges', 'ks2_current_streak', 'ks2_daily_challenges', 'ks2_daily_missions',
  'ks2_daily_rewards', 'ks2_daily_streak', 'ks2_drawing_submissions', 'ks2_feature_usage', 'ks2_friend_requests',
  'ks2_friends', 'ks2_homework_submissions', 'ks2_learning_paths', 'ks2_micro_sessions', 'ks2_micro_streak',
  'ks2_path_progress', 'ks2_practical_work', 'ks2_progress_certificates', 'ks2_progress_data', 'ks2_reward_challenges',
  'ks2_reward_notifications', 'ks2_session_history', 'ks2_skill_trees', 'ks2_spaced_repetition',
  'ks2_streak_protection', 'ks2_struggle_tracking', 'ks2_tournaments', 'ks2_used_questions', 'ks2_virtual_pet',
] as const;

const OWNER_KEY = 'ks2_device_owner';
const savedKey = (childId: string, key: string) => `ks2_saved:${childId}:${key}`;

/**
 * Make this device's rewards belong to `childId`.
 * Returns true if anything was swapped. The services hold their data in memory,
 * so the page must then be reloaded.
 */
export function switchDeviceChild(childId: string): boolean {
  try {
    // Data saved before this existed goes to the first child seen afterwards.
    const owner = localStorage.getItem(OWNER_KEY) || childId;
    if (owner === childId) {
      localStorage.setItem(OWNER_KEY, childId);
      return false;
    }

    // Copy everything away first, so running out of space loses nothing.
    const current = CHILD_KEYS.map((key) => [key, localStorage.getItem(key)] as const);
    for (const [key, value] of current) {
      if (value !== null) localStorage.setItem(savedKey(owner, key), value);
      else localStorage.removeItem(savedKey(owner, key));
    }
    for (const key of CHILD_KEYS) {
      const saved = localStorage.getItem(savedKey(childId, key));
      localStorage.removeItem(key);
      if (saved !== null) {
        localStorage.removeItem(savedKey(childId, key));
        localStorage.setItem(key, saved);
      }
    }
    localStorage.setItem(OWNER_KEY, childId);
    return true;
  } catch (error) {
    console.warn('Unable to switch rewards on this device:', error);
    return false;
  }
}

/** Remove a deleted child's rewards from this device. */
export function forgetDeviceChild(childId: string): void {
  try {
    CHILD_KEYS.forEach((key) => localStorage.removeItem(savedKey(childId, key)));
    if (localStorage.getItem(OWNER_KEY) === childId) {
      CHILD_KEYS.forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem(OWNER_KEY);
    }
  } catch {
    // Storage is unavailable, so nothing is kept on this device.
  }
}
