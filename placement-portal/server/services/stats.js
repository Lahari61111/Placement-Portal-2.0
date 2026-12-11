
import { fetchLeetcode } from './leetcode.js';
import { fetchCodechef } from './codechef.js';

function isSynced(user, platform) {
  const status = user.syncStatus?.[platform];
  const handle = user.handles?.[platform];

  return (
    Boolean(handle) &&
    status?.verified === true &&
    status?.syncedHandle === handle
  );
}

// Count only successfully fetched statistics
export function recalc(user) {
  const leetcode = isSynced(user, 'leetcode')
    ? user.stats?.leetcode?.total || 0
    : 0;

  const codechef = isSynced(user, 'codechef')
    ? user.stats?.codechef?.total || 0
    : 0;

  user.totalSolved = leetcode + codechef;
}

export async function syncUser(user) {
  const leetcodeHandle = user.handles?.leetcode?.trim();
  const codechefHandle = user.handles?.codechef?.trim();

  if (!leetcodeHandle && !codechefHandle) {
    throw new Error('Link a LeetCode or CodeChef username first');
  }

  // Fetch all required statistics before saving anything
  const [leetcodeStats, codechefStats] = await Promise.all([
    leetcodeHandle
      ? fetchLeetcode(leetcodeHandle)
      : Promise.resolve(null),

    codechefHandle
      ? fetchCodechef(codechefHandle)
      : Promise.resolve(null)
  ]);

  const now = new Date();

  if (leetcodeStats) {
    user.set('stats.leetcode', leetcodeStats);

    user.set('syncStatus.leetcode', {
      verified: true,
      syncedAt: now,
      syncedHandle: leetcodeHandle
    });
  }

  if (codechefStats) {
    user.set('stats.codechef', codechefStats);

    user.set('syncStatus.codechef', {
      verified: true,
      syncedAt: now,
      syncedHandle: codechefHandle
    });
  }

  recalc(user);

  user.lastSynced = now;

  await user.save();

  return user;
}
