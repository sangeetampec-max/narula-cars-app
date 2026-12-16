import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Trash2, LogOut } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';

export default function EmployeesPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [ownerMeta, setOwnerMeta] = useState({ count: 1, max: 5 });
  const [sessions, setSessions] = useState([]);
  const [sessionMeta, setSessionMeta] = useState({ activeCount: 0, maxOwnerLogins: 5 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'staff',
    authProvider: 'google',
  });
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, sessionsRes] = await Promise.all([
        api.get('/users'),
        api.get('/auth/sessions'),
      ]);
      const list = usersRes.data.users || [];
      setUsers(list);
      setOwnerMeta({
        count: usersRes.data.ownerCount ?? list.filter((u) => u.role === 'owner').length,
        max: usersRes.data.maxOwners ?? 5,
      });
      setSessions(sessionsRes.data.sessions || []);
      setSessionMeta({
        activeCount: sessionsRes.data.activeCount ?? 0,
        maxOwnerLogins: sessionsRes.data.maxOwnerLogins ?? 5,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setCreating(true);
    try {
      await api.post('/users', form);
      setForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'staff',
        authProvider: 'google',
      });
      setFeedback({ type: 'success', text: 'Account created successfully.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id, updates) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.put(`/users/${id}`, updates);
      setFeedback({ type: 'success', text: 'Account updated.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete account for ${emp.name}?`)) return;
    try {
      await api.delete(`/users/${emp._id}`);
      setFeedback({ type: 'success', text: 'Account deleted.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleRevokeSession = async (sessionId) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.delete(`/auth/sessions/${sessionId}`);
      setFeedback({ type: 'success', text: 'Partner login session signed out.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const ownerLimitReached = ownerMeta.count >= ownerMeta.max;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">Team</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            Manage Partners &amp; Employees
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700">
            Owner Accounts: {ownerMeta.count} / {ownerMeta.max}
          </span>
          <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700">
            Active Owner Logins: {sessionMeta.activeCount} / {sessionMeta.maxOwnerLogins}
          </span>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-lg border p-3 text-xs ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleCreate} className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Add Partner Owner or Employee (Gmail / Password)
          </h2>
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, authProvider: 'google', password: '' }))}
              className={`rounded-md px-2.5 py-1 font-medium ${
                form.authProvider === 'google'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              Google Sign-In
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, authProvider: 'local' }))}
              className={`rounded-md px-2.5 py-1 font-medium ${
                form.authProvider === 'local'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              Email &amp; Password
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name *"
            required
            className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={form.authProvider === 'google' ? 'Partner Gmail *' : 'Email *'}
            required
            className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
          />
          {form.authProvider === 'local' ? (
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password *"
              minLength={6}
              required
              className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
            />
          ) : (
            <div className="flex items-center rounded-lg border border-dashed border-neutral-200 bg-[#FAFAFA] px-3 py-2 text-[11px] text-neutral-500">
              Signs in with Google
            </div>
          )}
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone"
            className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs outline-none focus:border-neutral-900"
          >
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
            <option value="owner" disabled={ownerLimitReached}>
              {ownerLimitReached ? 'Owner (5/5 Max)' : 'Owner (Partner)'}
            </option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="mt-4 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {creating ? 'Creating...' : 'Create Account'}
        </button>
      </form>

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl bg-neutral-200" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((emp) => {
                  const isSelf = emp._id === currentUser?._id;
                  return (
                    <tr key={emp._id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-900">
                          {emp.name} {isSelf && '(You)'}
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          {emp.email} ·{' '}
                          <span className="capitalize">
                            {emp.authProvider === 'both'
                              ? 'Google + Password'
                              : emp.authProvider === 'google'
                              ? 'Google Auth'
                              : 'Password'}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 py-3 text-neutral-600">{emp.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <select
                          value={emp.role}
                          disabled={isSelf}
                          onChange={(e) => handleUpdate(emp._id, { role: e.target.value })}
                          className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs capitalize outline-none disabled:opacity-50"
                        >
                          <option value="staff">Staff</option>
                          <option value="manager">Manager</option>
                          <option value="owner" disabled={emp.role !== 'owner' && ownerLimitReached}>
                            Owner
                          </option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleUpdate(emp._id, { isActive: !emp.isActive })}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-50 ${
                            emp.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {emp.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDelete(emp)}
                            className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Active Owner Partner Sessions */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                Active Owner Sessions ({sessionMeta.activeCount} / {sessionMeta.maxOwnerLogins})
              </h2>
            </div>
            {sessions.length === 0 ? (
              <p className="text-xs text-neutral-500">No active owner sessions.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {sessions.map((s) => (
                  <div
                    key={s._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">
                        {s.user?.name || 'Owner'} ({s.user?.email}){' '}
                        {s.isCurrent && (
                          <span className="ml-1 rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] text-white">
                            Current Device
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        Signed in {formatDate(s.createdAt)} · {s.userAgent || 'Browser'}
                      </p>
                    </div>
                    {!s.isCurrent && (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(s._id)}
                        className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:border-rose-500 hover:text-rose-600"
                      >
                        <LogOut className="h-3 w-3" />
                        Sign Out Session
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
