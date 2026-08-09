import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../../data/homeData';
import { useInView } from '../../hooks/useInView';

export default function CategoriesSection() {
  const ref  = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const navigate = useNavigate();

  return (
    <section className="py-20 px-4" ref={ref} style={{ background: '#fff' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-12 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: '#eef2ff', color: '#6366f1' }}>Our Services</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            Browse by <span style={{ color: '#6366f1' }}>Category</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            From home maintenance to professional installations — we've got every service you need.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <button
              key={cat.id}
              id={`category-${cat.id}`}
              onClick={() => navigate(`/services?category=${cat.id}`)}
              className={`category-card reveal ${visible ? 'visible' : ''} group flex flex-col items-center gap-3 p-5 rounded-2xl cursor-pointer text-center`}
              style={{
                background: '#fff',
                border: '1.5px solid #f3f4f6',
                transitionDelay: `${i * 40}ms`,
              }}
            >
              {/* Icon circle */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                style={{ background: cat.bg }}
              >
                {cat.icon}
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800 leading-tight">{cat.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{cat.count}</p>
              </div>

              {/* Hover arrow */}
              <ArrowRight
                size={14}
                className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity -mt-1"
              />
            </button>
          ))}
        </div>

        {/* View All */}
        <div className={`text-center mt-10 reveal ${visible ? 'visible' : ''}`}>
          <button
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-gray-900 dark:text-white transition-all hover:shadow-lg hover:opacity-95 active:scale-95"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
          >
            View All Services <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
