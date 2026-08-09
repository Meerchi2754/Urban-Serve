import { useRef } from 'react';
import { Star, Quote } from 'lucide-react';
import { REVIEWS } from '../../data/homeData';
import { useInView } from '../../hooks/useInView';

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={13} fill={n <= rating ? '#f59e0b' : 'none'} stroke="#f59e0b" />
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  const ref     = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);

  return (
    <section
      ref={ref}
      className="py-20 px-4"
      style={{ background: 'linear-gradient(160deg,#f0f4ff 0%,#faf5ff 100%)' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-12 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: '#ede9fe', color: '#6d28d9' }}>Customer Love</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            What Our Customers <span style={{ color: '#8b5cf6' }}>Say</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Don't just take our word for it — thousands of happy customers speak for themselves.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {REVIEWS.map((r, i) => (
            <div
              key={r.id}
              className={`reveal ${visible ? 'visible' : ''} bg-white rounded-2xl p-6 flex flex-col gap-4 group transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              style={{
                border: '1.5px solid #f3f4f6',
                transitionDelay: `${i * 80}ms`,
              }}
            >
              {/* Quote icon */}
              <div className="flex items-start justify-between">
                <Quote size={28} style={{ color: '#e0e7ff' }} />
                {/* Service tag */}
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 flex items-center gap-1">
                  {r.serviceIcon} {r.service}
                </span>
              </div>

              {/* Comment */}
              <p className="text-gray-600 text-sm leading-relaxed flex-1">"{r.comment}"</p>

              {/* Divider */}
              <div className="h-px bg-gray-100" />

              {/* Reviewer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-gray-900 dark:text-white text-sm font-bold flex-shrink-0"
                    style={{ background: `linear-gradient(135deg,${r.avatarColor},${r.avatarColor}99)` }}
                  >
                    {r.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{r.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{r.date}</p>
                  </div>
                </div>
                <StarRow rating={r.rating} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
