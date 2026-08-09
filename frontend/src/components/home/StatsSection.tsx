import { useEffect, useRef, useState } from 'react';
import { STATS } from '../../data/homeData';
import { useInView } from '../../hooks/useInView';

function CountUp({ target, suffix, started }: { target: number; suffix: string; started: boolean }) {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!started) return;
    const duration = 2000;
    const start    = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCount(+(target * eased).toFixed(target < 10 ? 1 : 0));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [started, target]);

  return (
    <span>
      {count.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

export default function StatsSection() {
  const ref     = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, 0.3);

  return (
    <section
      ref={ref}
      className="py-20 px-4"
      style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 40%,#4c1d95 100%)' }}
    >
      {/* Decorative bg */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className={`text-center mb-14 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#a5b4fc' }}>By The Numbers</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
            Trusted at <span style={{ color: '#a5b4fc' }}>Scale</span>
          </h2>
          <p className="text-indigo-300 max-w-xl mx-auto">
            Thousands of happy customers across India rely on UrbanServices every day.
          </p>
        </div>

        {/* Counter Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`reveal ${visible ? 'visible' : ''} text-center p-8 rounded-2xl`}
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
                transitionDelay: `${i * 100}ms`,
              }}
            >
              <div className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-2">
                <CountUp target={s.value} suffix={s.suffix} started={visible} />
              </div>
              <p className="text-indigo-300 text-sm font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
