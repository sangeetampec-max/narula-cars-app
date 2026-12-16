import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { RTO_STATUS_LABELS, formatINR } from '../utils/formatters';

export default function RtoManagementPage() {
  const { isOwner } = useAuth();
  const { settings } = useSettings();
  const [cars, setCars] = useState([]);
  const [rtoFilter, setRtoFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadCars = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/cars', {
        params: {
          status: 'all',
          limit: 50,
          rtoTransferStatus: rtoFilter === 'all' ? undefined : rtoFilter,
        },
      });
      setCars(data.cars || []);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [rtoFilter]);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  const handleRtoUpdate = async (carId, updates) => {
    setFeedback({ type: '', text: '' });
    try {
      const { data } = await api.put(`/cars/${carId}`, updates);
      setCars((prev) => prev.map((c) => (c._id === carId ? data.car : c)));
      setFeedback({ type: 'success', text: 'RTO record updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Documentation
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            RTO Management
          </h1>
        </div>
        {isOwner && (
          <Link
            to="/owner/settings"
            className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-900"
          >
            Configure RTO Services
          </Link>
        )}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4 text-xs text-neutral-600">
        <span className="font-semibold text-neutral-900">
          RTO Assistance: {settings.rtoSettings?.rtoAssistanceEnabled ? 'Enabled' : 'Disabled'}
        </span>{' '}
        · NOC Support: {settings.rtoSettings?.nocAssistance ? 'Active' : 'Off'} ·{' '}
        {(settings.rtoSettings?.supportedStates || []).join(', ')}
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
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {[
          { key: 'all', label: 'All Vehicles' },
          { key: 'included', label: 'RTO Included' },
          { key: 'noc_ready', label: 'NOC Ready' },
          { key: 'extra_charges', label: 'Extra Charges' },
          { key: 'pending', label: 'Processing' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRtoFilter(tab.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              rtoFilter === tab.key
                ? 'bg-neutral-900 text-white'
                : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-neutral-200" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Private Reg</th>
                <th className="px-4 py-3">RTO Code</th>
                <th className="px-4 py-3">Transfer Status</th>
                <th className="px-4 py-3">Est. Fee</th>
                <th className="px-4 py-3">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {cars.map((car) => (
                <tr key={car._id} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-neutral-900">
                      {car.manufacturingYear} {car.brand} {car.model}
                    </p>
                    <p className="text-[11px] capitalize text-neutral-400">{car.status}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-neutral-700">
                    {car.registrationNumber || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-neutral-900">{car.rtoCode || 'N/A'}</p>
                    <p className="text-[11px] text-neutral-400">
                      {[car.rtoCity, car.rtoState].filter(Boolean).join(', ')}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={car.rtoTransferStatus || 'included'}
                      onChange={(e) =>
                        handleRtoUpdate(car._id, { rtoTransferStatus: e.target.value })
                      }
                      aria-label={`RTO status for ${car.model}`}
                      className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs outline-none focus:border-neutral-900"
                    >
                      {Object.entries(RTO_STATUS_LABELS).map(([val, lbl]) => (
                        <option key={val} value={val}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {car.rtoChargesEstimate > 0 ? formatINR(car.rtoChargesEstimate) : '₹0'}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/owner/cars/${car._id}/edit`}
                      className="font-medium text-orange-600 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
