
import { Router } from 'express';
import { z } from 'zod';
import { auth } from '../middleware/auth.js';
import { wrap } from '../middleware/errorHandler.js';
import { syncUser, recalc } from '../services/stats.js';

const router = Router();

router.use(auth);

router.get('/me', (req, res) => {
  res.json(req.user);
});

router.put('/handles', wrap(async (req, res) => {
  const data = z.object({
    leetcode: z.string().trim().max(60).optional(),
    codechef: z.string().trim().max(60).optional(),
    hackerrank: z.string().trim().max(60).optional()
  }).parse(req.body);

  const user = req.user;

  const platforms = ['leetcode', 'codechef', 'hackerrank'];

  let changed = false;

  for (const platform of platforms) {
    if (data[platform] === undefined) continue;

    const oldHandle = user.handles?.[platform] || '';
    const newHandle = data[platform];

    if (oldHandle !== newHandle) {
      changed = true;

      user.set(`handles.${platform}`, newHandle);

      // Clear statistics belonging to the previous username
      if (platform === 'leetcode') {
        user.set('stats.leetcode', {
          easy: 0,
          medium: 0,
          hard: 0,
          total: 0
        });
      } else {
        user.set(`stats.${platform}.total`, 0);
      }

      // Invalidate previous synchronization
      if (platform === 'leetcode' || platform === 'codechef') {
        user.set(`syncStatus.${platform}`, {
          verified: false,
          syncedAt: null,
          syncedHandle: ''
        });
      }
    }
  }

  recalc(user);

  if (changed) {
    user.lastSynced = null;
  }

  await user.save();

  res.json(user);
}));

// Manual counts are permanently disabled
router.put('/manual-counts', (req, res) => {
  res.status(403).json({
    error: 'Manual problem counts are disabled.'
  });
});

// Fetch LeetCode and CodeChef statistics automatically
router.post('/sync', wrap(async (req, res) => {
  try {
    const user = await syncUser(req.user);
    res.json(user);
  } catch (error) {
    res.status(502).json({
      error: 'Profile synchronization failed: ' + error.message
    });
  }
}));

export default router;
