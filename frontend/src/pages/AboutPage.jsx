import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import SEO from '../components/SEO';

export default function AboutPage() {
  const { settings } = useSettings();

  const structuredData = useMemo(() => {
    const origin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: settings.businessName || 'NARULACARS',
        description: settings.description,
        url: origin,
        telephone: settings.phone,
        email: settings.email,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'About Us', item: `${origin}/about` },
        ],
      },
    ];
  }, [settings]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SEO
        title="About Us — Trusted Pre-Owned Car Dealership"
        description="Learn about NARULACARS's 150+ point inspection, transparent pre-owned car pricing, and end-to-end RTO RC transfer services."
        keywords="about NARULACARS, certified used car dealer, RTO transfer dealership"
        canonicalPath="/about"
        structuredData={structuredData}
      />

      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            About {settings.businessName || 'NARULACARS'}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
            Driven by Trust, Verified by Experts
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-600">{settings.description}</p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            Every vehicle undergoes thorough mechanical inspection, verified odometer checks, and
            end-to-end RTO paperwork support so you buy with complete confidence.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-orange-600"
            >
              Browse Cars
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-medium text-neutral-900 hover:border-neutral-900"
            >
              Visit Showroom
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-8">
          <img
            src={settings.logo || '/narula-cars-logo.jpg'}
            alt={settings.businessName || 'NARULA CARS'}
            width="240"
            height="135"
            className="mx-auto h-32 w-auto rounded-xl object-contain"
          />
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-neutral-100 pt-6 text-center">
            {[
              ['150+', 'Checkpoints'],
              ['100%', 'RTO Support'],
              ['25+', 'Showroom Slots'],
            ].map(([val, lbl]) => (
              <div key={lbl}>
                <p className="text-xl font-bold text-neutral-900">{val}</p>
                <p className="mt-0.5 text-xs text-neutral-500">{lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'Quality First Selection',
            points: [
              'Non-accidental chassis verification',
              'Engine & suspension inspection',
              'Verified service history & odometer',
            ],
          },
          {
            title: 'Hassle-Free RTO Services',
            points: [
              'RC ownership transfer handling',
              'Inter-state NOC & tax clearance',
              'Bank hypothecation cancellation',
            ],
          },
          {
            title: 'Customer-First Team',
            points: [
              'Flexible test-drive scheduling',
              'Transparent pricing, zero hidden fees',
              'Post-sale documentation assistance',
            ],
          },
        ].map((block) => (
          <div key={block.title} className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-neutral-900">{block.title}</h2>
            <ul className="mt-4 space-y-2.5 text-xs text-neutral-600">
              {block.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
