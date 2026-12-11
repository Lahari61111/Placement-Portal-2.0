
function syncedCount(user, platform) {
  const status = user.syncStatus?.[platform];
  const handle = user.handles?.[platform];

  if (
    !handle ||
    status?.verified !== true ||
    status?.syncedHandle !== handle ||
    !status?.syncedAt
  ) {
    return 0;
  }

  const count = user.stats?.[platform]?.total;

  return Number.isSafeInteger(count) && count >= 0
    ? count
    : 0;
}

export function eligibility(user, job) {
  const e = job.eligibility || {};

  const leetcode = syncedCount(user, 'leetcode');
  const codechef = syncedCount(user, 'codechef');

  const totalSolved = leetcode + codechef;

  const problemsNeeded = Math.max(
    0,
    (e.minSolved || 0) - totalSolved
  );

  const cgpaOK = (user.cgpa || 0) >= (e.minCgpa || 0);

  const branchOK =
    !e.branches?.length ||
    e.branches.some(
      b =>
        b.toLowerCase() ===
        String(user.branch || '').toLowerCase()
    );

  const open = new Date(job.deadline) > new Date();

  return {
    eligible:
      problemsNeeded === 0 &&
      cgpaOK &&
      branchOK &&
      open,

    problemsNeeded,
    cgpaOK,
    branchOK,
    open
  };
}
