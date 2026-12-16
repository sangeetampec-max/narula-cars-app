import { useCallback, useEffect, useState } from 'react';
import { Phone, MessageCircle, Search, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl, formatDate } from '../utils/formatters';
import EnquiryForm from '../components/EnquiryForm';

const STATUS_OPTIONS = ['New', 'Contacted', 'Follow-up Required', 'Completed'];

export default function EnquiriesPage() {
  const { canManageInventory } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [cars, setCars] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [notesDraft, setNotesDraft] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/enquiries', {
        params: {
          status: statusFilter,
          search: search.trim() || undefined,
        },
      });
      const list = data.enquiries || [];
      setEnquiries(list);
      const initialNotes = {};
      list.forEach((e) => {
        initialNotes[e._id] = e.internalNotes || '';
      });
      setNotesDraft(initialNotes);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  useEffect(() => {
    api
      .get('/cars', { params: { status: 'available', limit: 25 } })
      .then(({ data }) => setCars(data.cars || []))
      .catch(() => {});

    if (canManageInventory) {
      api
        .get('/users/assignable')
        .then(({ data }) => setEmployees(data.users || []))
        .catch(() => {});
    }
  }, [canManageInventory]);

  const handleUpdateEnquiry = async (id, payload) => {
    setFeedback({ type: '', text: '' });
    try {
      const { data } = await api.put(`/enquiries/${id}`, payload);
      setEnquiries((prev) => prev.map((e) => (e._id === id ? data.enquiry : e)));
      setFeedback({ type: 'success', text: 'Enquiry updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDeleteEnquiry = async (id) => {
    if (!window.confirm('Delete this customer enquiry?')) return;
    try {
      await api.delete(`/enquiries/${id}`);
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      setFeedback({ type: 'success', text: 'Enquiry deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">Leads</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            Customer Enquiries
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal((prev) => !prev)}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600"
        >
          {showAddModal ? 'Close Form' : '+ Register Enquiry'}
        </button>
      </div>

      {showAddModal && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-neutral-900">Register Walk-In Enquiry</h2>
          <EnquiryForm
            cars={cars}
            onSuccess={() => {
              setShowAddModal(false);
              loadEnquiries();
            }}
          />
        </div>
      )}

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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email..."
            className="w-full rounded-lg border border-neutral-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-neutral-200" />
          ))}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-xs text-neutral-500">
          No customer enquiries found.
        </div>
      ) : (
        <div className="space-y-3">
          {enquiries.map((enq) => (
            <div
              key={enq._id}
              className="rounded-xl border border-neutral-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900">{enq.customerName}</h3>
                    <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                      {enq.status}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {formatDate(enq.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    {enq.phone}
                    {enq.email ? ` · ${enq.email}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {enq.carId
                      ? `${enq.carId.manufacturingYear} ${enq.carId.brand} ${enq.carId.model} (${enq.carId.variant})`
                      : 'General Showroom Enquiry'}
                  </p>
                  {enq.message && (
                    <p className="mt-2 rounded-lg border border-neutral-100 bg-[#FAFAFA] p-2.5 text-xs text-neutral-600">
                      "{enq.message}"
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={`tel:${enq.phone}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      enq.phone,
                      `Hello ${enq.customerName}, this is NARULACARS following up on your enquiry.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-orange-600"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  {canManageInventory && (
                    <button
                      type="button"
                      onClick={() => handleDeleteEnquiry(enq._id)}
                      className="inline-flex items-center rounded-lg px-2 py-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-neutral-100 pt-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-neutral-500">
                    Status
                  </label>
                  <select
                    value={enq.status}
                    onChange={(e) => handleUpdateEnquiry(enq._id, { status: e.target.value })}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-neutral-900"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {canManageInventory && (
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-neutral-500">
                      Assign Staff
                    </label>
                    <select
                      value={enq.assignedTo?._id || ''}
                      onChange={(e) =>
                        handleUpdateEnquiry(enq._id, { assignedTo: e.target.value || null })
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-neutral-900"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>
                          {emp.name} ({emp.role})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className={canManageInventory ? '' : 'sm:col-span-2'}>
                  <label className="mb-1 block text-[11px] font-medium text-neutral-500">
                    Internal Notes
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={notesDraft[enq._id] ?? ''}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [enq._id]: e.target.value }))
                      }
                      placeholder="Add note..."
                      className="flex-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-neutral-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateEnquiry(enq._id, { internalNotes: notesDraft[enq._id] ?? '' })
                      }
                      className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-600"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
