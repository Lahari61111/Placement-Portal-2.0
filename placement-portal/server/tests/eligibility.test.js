import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibility } from '../services/eligibility.js';

const future = () => new Date(Date.now() + 86400000);

function syncedUser(leetcode, codechef) {
  const now = new Date();

  return {
    handles: {
      leetcode: 'student_leetcode',
      codechef: 'student_codechef'
    },
    stats: {
      leetcode: { total: leetcode },
      codechef: { total: codechef }
    },
    syncStatus: {
      leetcode: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_leetcode'
      },
      codechef: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_codechef'
      }
    },
    cgpa: 8,
    branch: 'CSE'
  };
}

// Test 1: Eligible using both platforms
test('eligible student with LeetCode and CodeChef', () => {
  const user = syncedUser(14, 249);

  const job = {
    deadline: future(),
    eligibility: {
      minSolved: 200,
      minCgpa: 7,
      branches: ['CSE']
    }
  };

  assert.equal(eligibility(user, job).eligible, true);
});

// Test 2: Not enough combined problems
test('not enough problems', () => {
  const user = syncedUser(40, 50);

  const job = {
    deadline: future(),
    eligibility: { minSolved: 100 }
  };

  assert.equal(eligibility(user, job).problemsNeeded, 10);
});

// Test 3: Expired job
test('expired job', () => {
  const user = syncedUser(100, 200);

  const job = {
    deadline: new Date(0),
    eligibility: { minSolved: 0 }
  };

  assert.equal(eligibility(user, job).eligible, false);
});

// Test 4: Reject legacy manual CodeChef counts
test('manual CodeChef counts cannot make student eligible', () => {
  const user = syncedUser(20, 4980);

  user.totalSolved = 5000;

  // CodeChef was not automatically synchronized
  user.syncStatus.codechef.verified = false;

  const job = {
    deadline: future(),
    eligibility: { minSolved: 100 }
  };

  const result = eligibility(user, job);

  assert.equal(result.eligible, false);
  assert.equal(result.problemsNeeded, 80);
});

// Test 5: Reject counts linked to another username
test('changed CodeChef username invalidates old counts', () => {
  const user = syncedUser(14, 249);

  user.handles.codechef = 'different_student';

  const job = {
    deadline: future(),
    eligibility: { minSolved: 100 }
  };

  const result = eligibility(user, job);

  assert.equal(result.eligible, false);
  assert.equal(result.problemsNeeded, 86);
});

// Test 6: CGPA requirement
test('student with insufficient CGPA is not eligible', () => {
  const user = syncedUser(14, 249);

  const job = {
    deadline: future(),
    eligibility: {
      minSolved: 100,
      minCgpa: 9
    }
  };

  const result = eligibility(user, job);

  assert.equal(result.eligible, false);
  assert.equal(result.cgpaOK, false);
});

// Test 7: Branch requirement
test('student from another branch is not eligible', () => {
  const user = syncedUser(14, 249);

  const job = {
    deadline: future(),
    eligibility: {
      minSolved: 100,
      branches: ['ECE']
    }
  };

  const result = eligibility(user, job);

  assert.equal(result.eligible, false);
  assert.equal(result.branchOK, false);
});

// Test 8: Missing syncStatus entirely — counts are rejected (returns 0)
test('missing syncStatus for a platform returns 0 count', () => {
  const user = {
    handles: {
      leetcode: 'student_leetcode',
      codechef: 'student_codechef'
    },
    stats: {
      leetcode: { total: 100 },
      codechef: { total: 200 }
    },
    // syncStatus missing entirely
    cgpa: 8,
    branch: 'CSE'
  };

  const job = {
    deadline: future(),
    eligibility: { minSolved: 50 }
  };

  const result = eligibility(user, job);
  assert.equal(result.eligible, false);
  assert.equal(result.problemsNeeded, 50);
});

// Test 9: Missing syncedAt in syncStatus rejects platform counts
test('missing syncedAt in syncStatus rejects platform counts', () => {
  const now = new Date();
  const user = {
    handles: {
      leetcode: {
        verified: true,
        syncedHandle: 'student_leetcode'
        // syncedAt missing
      },
      codechef: {
        verified: true,
        syncedHandle: 'student_codechef'
        // syncedAt missing
      }
    },
    stats: {
      leetcode: { total: 100 },
      codechef: { total: 200 }
    },
    syncStatus: {
      leetcode: {
        verified: true,
        syncedHandle: 'student_leetcode'
        // syncedAt missing
      },
      codechef: {
        verified: true,
        syncedHandle: 'student_codechef'
        // syncedAt missing
      }
    },
    cgpa: 8,
    branch: 'CSE'
  };

  const job = {
    deadline: future(),
    eligibility: { minSolved: 250 }
  };

  const result = eligibility(user, job);
  assert.equal(result.eligible, false);
  assert.equal(result.problemsNeeded, 50);
});

// Test 10: Zero problems needed — exact match on minSolved
test('user with exactly minSolved problems is eligible', () => {
  const now = new Date();
  const user = syncedUser(100, 150);

  const job = {
    deadline: future(),
    eligibility: { minSolved: 250 }
  };

  const result = eligibility(user, job);
  assert.equal(result.eligible, true);
  assert.equal(result.problemsNeeded, 0);
});

// Test 11: CGPA exactly at threshold — boundary condition
test('user with CGPA exactly at minCgpa threshold is eligible', () => {
  const now = new Date();
  const user = {
    handles: {
      leetcode: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_leetcode'
      },
      codechef: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_codechef'
      }
    },
    stats: {
      leetcode: { total: 100 },
      codechef: { total: 150 }
    },
    syncStatus: {
      leetcode: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_leetcode'
      },
      codechef: {
        verified: true,
        syncedAt: now,
        syncedHandle: 'student_codechef'
      }
    },
    cgpa: 8.5,
    branch: 'CSE'
  };

  const job = {
    deadline: future(),
    eligibility: {
      minSolved: 250,
      minCgpa: 8.5
    }
  };

  const result = eligibility(user, job);
  assert.equal(result.eligible, true);
  assert.equal(result.cgpaOK, true);
});