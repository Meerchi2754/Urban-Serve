import { useRef } from 'react';
import { Search, Calendar, Star, ThumbsUp } from 'lucide-react';
import { useInView } from '../../hooks/useInView';

const STEPS = [
  {
    num: '01', icon: <Search size={28} />, color: '#6366f1', bg: '#eef2ff',
    title: 'Browse Services',
    desc: 'Explore hundreds of professional services across 12+ categories tailored to your needs.',
  },
  {
    num: '02', icon: <Calendar size={28} />, color: '#10b981', bg: '#d1fae5',
    title: 'Book Instantly',
    desc: 'Select your preferred time slot and book in under 60 seconds — no calls required.',
  },
  {
    num: '03', icon: <Star size={28} />, color: '#f59e0b', bg: '#fef3c7',
    title: 'Get Quality Service',
    desc: 'Our background-verified professionals arrive on time and deliver top-notch results.',
  },
  {
    num: '04', icon: <ThumbsUp size={28} />, color: '#8b5cf6', bg: '#ede9fe',
    title: 'Rate & Review',
    desc: 'Share your experience to help others discover the best providers on the platform.',
  },
];

export default function HowItWorksSection() {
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
        <div className={`text-center mb-14 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: '#ede9fe', color: '#8b5cf6' }}>Simple Process</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            How It <span style={{ color: '#8b5cf6' }}>Works</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Getting professional help has never been easier. Four simple steps to a job well done.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-0.5 z-0"
            style={{ background: 'linear-gradient(90deg,#6366f1,#10b981,#f59e0b,#8b5cf6)' }} />

          {STEPS.map((step, i) => (
            <div
              key={step.num}
              className={`reveal ${visible ? 'visible' : ''} relative z-10 flex flex-col items-center text-center`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              {/* Icon */}
              <div
                className={`w-28 h-28 rounded-3xl flex flex-col items-center justify-center mb-5 shadow-md ${visible ? 'step-icon-visible' : ''}`}
                style={{ background: step.bg, color: step.color, animationDelay: `${i * 0.4}s` }}
              >
                {step.icon}
                <span className="text-xs font-bold mt-1.5 opacity-60">{step.num}</span>
              </div>

              <h3 className="text-lg font-bold text-gray-800 mb-2">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-[200px]">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
