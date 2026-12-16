import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatINR, getCarPrimaryImage } from '../utils/formatters';

export default function DashboardOverviewPage() {
  const { user, canManageInventory } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentCars, setRecentCars] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/stats')
      .then(({ data }) => {
        if (active) {
          setStats(data.stats);
          setRecentCars(data.recentCars || []);
          setRecentEnquiries(data.recentEnquiries || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-24 animate-pulse rounded-xl bg-neutral-200" />
        ))}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Cars', value: stats?.totalCars ?? 0 },
    { label: 'Available', value: stats?.availableCars ?? 0 },
    { label: 'Sold', value: stats?.soldCars ?? 0 },
    { label: 'Reserved', value: stats?.reservedCars ?? 0 },
    { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0 },
    { label: 'New Enquiries', value: stats?.newEnquiries ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            Hello, {user?.name}
          </h1>
        </div>
        {canManageInventory && (
          <div className="flex gap-2">
            <Link
              to="/owner/rto"
              className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-900"
            >
              RTO Management
            </Link>
            <Link
              to="/owner/cars/new"
              className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-orange-600"
            >
              Add New Car
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-neutral-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-neutral-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">Recently Added Cars</h2>
            <Link to="/owner/inventory" className="text-xs font-medium text-orange-600 hover:underline">
              Manage Cars &rarr;
            </Link>
          </div>
          {recentCars.length === 0 ? (
            <p className="text-xs text-neutral-500">No cars added yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {recentCars.map((car) => (
                <div key={car._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <img
                      src={getCarPrimaryImage(car)}
                      alt=""
                      className="h-10 w-14 rounded-md object-cover bg-neutral-100"
                    />
                    <div>
                      <p className="text-xs font-semibold text-neutral-900">
                        {car.manufacturingYear} {car.brand} {car.model}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {formatINR(car.price)} · {car.rtoCode || 'RTO'}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] capitalize text-neutral-600">
                    {car.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">Recent Enquiries</h2>
            <Link to="/owner/enquiries" className="text-xs font-medium text-orange-600 hover:underline">
              View All &rarr;
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="text-xs text-neutral-500">No enquiries yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {recentEnquiries.map((enq) => (
                <div key={enq._id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-xs font-semibold text-neutral-900">{enq.customerName}</p>
                    <p className="text-[11px] text-neutral-500">
                      {enq.phone} ·{' '}
                      {enq.carId
                        ? `${enq.carId.manufacturingYear} ${enq.carId.brand} ${enq.carId.model}`
                        : 'General'}
                    </p>
                    <p className="mt-0.5 text-[10px] text-neutral-400">{formatDate(enq.createdAt)}</p>
                  </div>
                  <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
