import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CheckCircle2, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatKm, getCarPrimaryImage } from '../utils/formatters';

export default function InventoryPage() {
  const { isOwner, canManageInventory } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/cars', {
        params: {
          status: statusFilter,
          search: search.trim() || undefined,
          limit: 50,
          sort: 'newest',
        },
      });
      setCars(data.cars || []);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Failed to load inventory.') });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleStatusChange = async (carId, newStatus) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.put(`/cars/${carId}`, { status: newStatus });
      setFeedback({ type: 'success', text: `Vehicle marked as ${newStatus}.` });
      setCars((prev) =>
        prev.map((c) => (c._id === carId ? { ...c, status: newStatus } : c))
      );
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleSavePrice = async (carId) => {
    const parsed = Number(priceDraft);
    if (!parsed || parsed <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a valid selling price.' });
      return;
    }
    try {
      await api.put(`/cars/${carId}`, { price: parsed });
      setCars((prev) => prev.map((c) => (c._id === carId ? { ...c, price: parsed } : c)));
      setEditingPriceId(null);
      setFeedback({ type: 'success', text: 'Price updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleToggleNegotiable = async (car) => {
    const nextVal = !(car.priceNegotiable !== false);
    try {
      await api.put(`/cars/${car._id}`, { priceNegotiable: nextVal });
      setCars((prev) =>
        prev.map((c) => (c._id === car._id ? { ...c, priceNegotiable: nextVal } : c))
      );
      setFeedback({
        type: 'success',
        text: nextVal ? 'Price marked as Negotiable.' : 'Price marked as Fixed.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (car) => {
    if (!window.confirm(`Delete ${car.manufacturingYear} ${car.brand} ${car.model} permanently?`)) {
      return;
    }
    try {
      await api.delete(`/cars/${car._id}`);
      setCars((prev) => prev.filter((c) => c._id !== car._id));
      setFeedback({ type: 'success', text: 'Car removed from inventory.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Inventory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">Manage Cars</h1>
        </div>
        {canManageInventory && (
          <Link
            to="/owner/cars/new"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600"
          >
            + Add New Car
          </Link>
        )}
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'available', 'reserved', 'sold'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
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
            placeholder="Search brand, model, RTO..."
            className="w-full rounded-lg border border-neutral-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-xl bg-neutral-200" />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-xs text-neutral-500">
          No vehicles match this filter.
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {cars.map((car) => (
            <div
              key={car._id}
              className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={getCarPrimaryImage(car)}
                  alt={`${car.brand} ${car.model}`}
                  className="h-16 w-24 shrink-0 rounded-lg object-cover bg-neutral-100"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {car.manufacturingYear} {car.brand} {car.model}
                    </h3>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        car.status === 'available'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : car.status === 'sold'
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {car.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {car.variant} · {formatKm(car.kilometersDriven)} · {car.fuelType} ·{' '}
                    {car.transmission}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-400">
                    RTO: {car.rtoCode || 'N/A'} ({car.rtoCity || car.rtoState || 'India'})
                    {car.registrationNumber ? ` · Reg: ${car.registrationNumber}` : ''}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {editingPriceId === car._id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          className="w-32 rounded-md border border-neutral-900 px-2 py-1 text-xs font-semibold outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrice(car._id)}
                          className="rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs text-neutral-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm font-bold text-neutral-900">
                          {formatINR(car.price)}
                        </span>
                        <span className="rounded border border-neutral-200 px-1.5 py-0.5 text-[10px] text-neutral-500">
                          {car.priceNegotiable !== false ? 'Negotiable' : 'Fixed'}
                        </span>
                        {canManageInventory && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(car._id);
                                setPriceDraft(String(car.price));
                              }}
                              className="text-xs font-medium text-neutral-500 underline-offset-2 hover:text-orange-600 hover:underline"
                            >
                              Update Price
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleNegotiable(car)}
                              className="text-xs font-medium text-neutral-500 underline-offset-2 hover:text-orange-600 hover:underline"
                            >
                              {car.priceNegotiable !== false ? 'Set Fixed' : 'Make Negotiable'}
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {canManageInventory && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {car.status !== 'available' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(car._id, 'available')}
                      className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                    >
                      Mark Available
                    </button>
                  )}
                  {car.status !== 'reserved' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(car._id, 'reserved')}
                      className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                    >
                      Reserve
                    </button>
                  )}
                  {car.status !== 'sold' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(car._id, 'sold')}
                      className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                    >
                      Mark as Sold
                    </button>
                  )}
                  <Link
                    to={`/owner/cars/${car._id}/edit`}
                    className="rounded-md bg-neutral-900 px-3 py-1 text-xs font-medium text-white hover:bg-orange-600"
                  >
                    Edit
                  </Link>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDelete(car)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
