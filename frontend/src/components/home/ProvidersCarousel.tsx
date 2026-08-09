import { useRef } from 'react';
import { Star, MapPin, ArrowRight, Award } from 'lucide-react';
import { PROVIDERS } from '../../data/homeData';
import { useInView } from '../../hooks/useInView';

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          size={12}
          fill={n <= Math.floor(rating) ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
        />
      ))}
      <span className="text-xs font-semibold text-gray-700 ml-1">{rating}</span>
    </div>
  );
}

function ProviderCard({ p }: { p: typeof PROVIDERS[0] }) {
  const BADGE_COLORS: Record<string, { bg: string; text: string }> = {
    'Top Rated':   { bg: '#fef3c7', text: '#b45309' },
    'Verified Pro':{ bg: '#d1fae5', text: '#065f46' },
    'Expert':      { bg: '#ede9fe', text: '#5b21b6' },
  };
  const bc = BADGE_COLORS[p.badge] || { bg: '#f3f4f6', text: '#374151' };

  return (
    <div
      className="provider-card flex-shrink-0 w-64 bg-white rounded-2xl p-5 mx-3"
      style={{ border: '1.5px solid #f3f4f6' }}
    >
      {/* Avatar + badge */}
      <div className="flex items-start justify-between mb-4">
        <div className="relative">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-gray-900 dark:text-white text-lg font-bold"
            style={{ background: `linear-gradient(135deg,${p.avatarColor},${p.avatarColor}99)` }}
          >
            {p.initials}
          </div>
          {/* Online dot */}
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-green-400 border-2 border-white" />
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1"
          style={{ background: bc.bg, color: bc.text }}>
          <Award size={11} />{p.badge}
        </span>
      </div>

      {/* Name + location */}
      <h3 className="font-bold text-gray-900 text-base">{p.name}</h3>
      <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-xs mt-0.5 mb-3">
        <MapPin size={11} />{p.location}
      </div>

      {/* Rating */}
      <StarRow rating={p.rating} />
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{p.reviews} reviews</p>

      {/* Services */}
      <div className="flex flex-wrap gap-1 mt-3 mb-4">
        {p.services.slice(0, 3).map(s => (
          <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{s}</span>
        ))}
      </div>

      {/* CTA */}
      <button
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1 transition-all hover:opacity-90 active:scale-95"
        style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
      >
        View Profile <ArrowRight size={14} />
      </button>
    </div>
  );
}

export default function ProvidersCarousel() {
  const ref     = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);

  // Duplicate for seamless loop
  const doubled = [...PROVIDERS, ...PROVIDERS];

  return (
    <section ref={ref} className="py-20 overflow-hidden" style={{ background: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className={`text-center mb-12 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: '#fef3c7', color: '#b45309' }}>Top Professionals</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            Featured <span style={{ color: '#f59e0b' }}>Providers</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Meet our highest-rated professionals — verified, skilled, and ready to help.
          </p>
        </div>
      </div>

      {/* Infinite marquee */}
      <div className="w-full overflow-hidden relative">
        {/* Gradient fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, #fff, transparent)' }} />
        <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, #fff, transparent)' }} />

        <div className="marquee-track py-4">
          {doubled.map((p, i) => (
            <ProviderCard key={`${p.id}-${i}`} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
