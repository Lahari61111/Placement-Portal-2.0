
import { Router } from 'express';
import User from '../models/User.js';
import { auth, requireRole } from '../middleware/auth.js';
import { wrap } from '../middleware/errorHandler.js';

const router = Router();

router.use(auth, requireRole('admin'));

// Count only automatically synchronized statistics
function getSyncedCount(student, platform) {
  const handle = student.handles?.[platform];
  const status = student.syncStatus?.[platform];

  if (
    !handle ||
    status?.verified !== true ||
    status?.syncedHandle !== handle ||
    !status?.syncedAt
  ) {
    return 0;
  }

  const count = student.stats?.[platform]?.total;

  return Number.isSafeInteger(count) && count >= 0
    ? count
    : 0;
}

// Get students ranked by LeetCode + CodeChef
router.get('/students', wrap(async (req, res) => {
  const students = await User.find({ role: 'student' });

  const rankedStudents = students.map(student => {
    const data = student.toObject();

    const leetcode = getSyncedCount(student, 'leetcode');
    const codechef = getSyncedCount(student, 'codechef');

    return {
      ...data,

      stats: {
        ...data.stats,
        leetcode: {
          ...data.stats?.leetcode,
          total: leetcode
        },
        codechef: {
          ...data.stats?.codechef,
          total: codechef
        }
      },

      totalSolved: leetcode + codechef
    };
  });

  rankedStudents.sort(
    (a, b) => b.totalSolved - a.totalSolved
  );

  res.json(rankedStudents);
}));

export default router;
