
import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Accounts() {
  const { user, refresh } = useAuth();

  const [handles, setHandles] = useState({
    leetcode: user?.handles?.leetcode || '',
    codechef: user?.handles?.codechef || '',
    hackerrank: user?.handles?.hackerrank || ''
  });

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function runAction(action, successMessage) {
    setBusy(true);
    setMsg('');
    setError('');

    try {
      await action();
      await refresh();
      setMsg(successMessage);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.message ||
        'Something went wrong'
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveUsernames() {
    await runAction(
      () => api.put('/profile/handles', handles),
      'Usernames saved successfully!'
    );
  }

  async function syncProfiles() {
    await runAction(
      () => api.post('/profile/sync'),
      'Coding profiles synchronized successfully!'
    );
  }

  const platforms = [
    {
      key: 'leetcode',
      label: 'LeetCode',
      placeholder: 'Enter LeetCode username'
    },
    {
      key: 'codechef',
      label: 'CodeChef',
      placeholder: 'Enter CodeChef username or profile URL'
    },
    {
      key: 'hackerrank',
      label: 'HackerRank',
      placeholder: 'Enter HackerRank username'
    }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">
        Link Coding Accounts
      </h2>

      <div className="panel space-y-4">
        <h3 className="font-bold text-xl">
          Coding Platform Usernames
        </h3>

        <p className="muted">
          Link your coding profiles to fetch problem-solving
          statistics automatically.
        </p>

        {platforms.map(platform => (
          <label className="field" key={platform.key}>
            <span>{platform.label}</span>

            <input
              type="text"
              placeholder={platform.placeholder}
              value={handles[platform.key]}
              disabled={busy}
              onChange={e =>
                setHandles(prev => ({
                  ...prev,
                  [platform.key]: e.target.value
                }))
              }
            />
          </label>
        ))}

        <div className="flex flex-wrap gap-3">
          <button
            className="btn"
            disabled={busy}
            onClick={saveUsernames}
          >
            {busy ? 'Please wait...' : 'Save Usernames'}
          </button>

          <button
            className="btn"
            disabled={busy}
            onClick={syncProfiles}
          >
            Sync Coding Profiles
          </button>
        </div>

        <p className="muted text-sm">
          LeetCode and CodeChef statistics are fetched
          automatically. HackerRank automatic synchronization
          is coming soon.
        </p>
      </div>

      <div className="panel space-y-4">
        <h3 className="font-bold text-xl">
          Coding Statistics
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="muted">LeetCode Solved</p>
            <p className="text-3xl font-bold">
              {user?.stats?.leetcode?.total ?? 0}
            </p>
          </div>

          <div>
            <p className="muted">CodeChef Solved</p>
            <p className="text-3xl font-bold">
              {user?.stats?.codechef?.total ?? 0}
            </p>
          </div>

          <div>
            <p className="muted">HackerRank</p>
            <p className="text-lg font-semibold">
              Coming Soon
            </p>
          </div>
        </div>

        <p className="muted text-sm">
          Counts are fetched from public coding profiles.
          Profile ownership is not yet verified.
        </p>
      </div>

      {msg && (
        <p className="text-green-400">{msg}</p>
      )}

      {error && (
        <p className="text-red-400">{error}</p>
      )}
    </div>
  );
}
