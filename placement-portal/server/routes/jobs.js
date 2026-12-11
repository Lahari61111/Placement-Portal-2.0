
import { Router } from 'express';
import { z } from 'zod';

import Job from '../models/Job.js';
import Application from '../models/Application.js';

import { auth, requireRole } from '../middleware/auth.js';
import { wrap } from '../middleware/errorHandler.js';
import { eligibility } from '../services/eligibility.js';

const router = Router();

router.use(auth);

const schema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  description: z.string().optional(),
  package: z.string().optional(),
  deadline: z.coerce.date(),
  eligibility: z.object({
    minSolved: z.coerce.number().int().min(0).default(0),
    minCgpa: z.coerce.number().min(0).max(10).default(0),
    branches: z.array(z.string()).default([])
  }).default({})
});

// Count only automatically synchronized problems
function getSyncedCount(user, platform) {
  const handle = user?.handles?.[platform];
  const status = user?.syncStatus?.[platform];

  if (
    !handle ||
    status?.verified !== true ||
    status?.syncedHandle !== handle ||
    !status?.syncedAt
  ) {
    return 0;
  }

  const count = user?.stats?.[platform]?.total;

  return Number.isSafeInteger(count) && count >= 0
    ? count
    : 0;
}

function getTotalSolved(user) {
  return (
    getSyncedCount(user, 'leetcode') +
    getSyncedCount(user, 'codechef')
  );
}

// Student views jobs and eligibility
router.get('/eligible', wrap(async (req, res) => {
  const jobs = await Job.find()
    .sort({ createdAt: -1 })
    .lean();

  const applied = await Application.find({
    user: req.user.id
  }).distinct('job');

  const ids = new Set(applied.map(String));

  res.json(
    jobs.map(job => ({
      ...job,
      ...eligibility(req.user, job),
      alreadyApplied: ids.has(String(job._id))
    }))
  );
}));

// Admin creates a job
router.post('/', requireRole('admin'), wrap(async (req, res) => {
  const data = schema.parse(req.body);

  const job = await Job.create({
    ...data,
    createdBy: req.user.id
  });

  res.status(201).json(job);
}));

// Admin updates a job
router.put('/:id', requireRole('admin'), wrap(async (req, res) => {
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    schema.parse(req.body),
    {
      new: true,
      runValidators: true
    }
  );

  if (!job) {
    return res.status(404).json({
      error: 'Job not found'
    });
  }

  res.json(job);
}));

// Admin deletes a job
router.delete('/:id', requireRole('admin'), wrap(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      error: 'Job not found'
    });
  }

  await Application.deleteMany({
    job: job.id
  });

  await job.deleteOne();

  res.json({ ok: true });
}));

// Student applies for an eligible job
router.post('/:id/apply', requireRole('student'), wrap(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      error: 'Job not found'
    });
  }

  const result = eligibility(req.user, job);

  if (!result.eligible) {
    return res.status(403).json({
      error: 'Not eligible or deadline passed'
    });
  }

  const existing = await Application.exists({
    user: req.user.id,
    job: job.id
  });

  if (existing) {
    return res.status(409).json({
      error: 'Already applied'
    });
  }

  // Save combined count at the moment of application
  const solvedAtApply = getTotalSolved(req.user);

  const application = await Application.create({
    user: req.user.id,
    job: job.id,
    solvedAtApply
  });

  res.status(201).json(application);
}));

// Admin views applicants ranked by current solved counts
router.get('/:id/applicants', requireRole('admin'), wrap(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      error: 'Job not found'
    });
  }

  const applications = await Application.find({
    job: job.id
  }).populate(
    'user',
    'name email regNo branch cgpa handles stats syncStatus'
  );

  const rankedApplicants = applications.map(application => {
    const data = application.toObject();

    const currentSolved = application.user
      ? getTotalSolved(application.user)
      : 0;

    return {
      ...data,

      // Preserve the count recorded at application time
      solvedAtApply: data.solvedAtApply,

      // Show current counts separately
      currentSolved,

      user: data.user
        ? {
            ...data.user,
            totalSolved: currentSolved
          }
        : null
    };
  });

  rankedApplicants.sort(
    (a, b) => b.currentSolved - a.currentSolved
  );

  res.json(rankedApplicants);
}));

export default router;
