import { useRef } from 'react';
import { ShieldCheck, BadgeIndianRupee, Award } from 'lucide-react';
import { useInView } from '../../hooks/useInView';

const USPS = [
  {
    icon: <ShieldCheck size={32} />,
    color: '#6366f1', bg: '#eef2ff',
    title: 'Verified Providers',
    desc: 'Every professional goes through thorough background checks, document verification, and skill assessments before joining our platform.',
    points: ['ID & Police Verification', 'Skill Assessment Test', 'Ongoing Performance Review'],
  },
  {
    icon: <BadgeIndianRupee size={32} />,
    color: '#10b981', bg: '#d1fae5',
    title: 'Transparent Pricing',
    desc: 'No hidden charges, no surprise bills. See the full cost breakdown before you confirm — always upfront, always fair.',
    points: ['Fixed Price Packages', 'No Hidden Charges', 'Free Re-service if Unsatisfied'],
  },
  {
    icon: <Award size={32} />,
    color: '#f59e0b', bg: '#fef3c7',
    title: 'Quality Guarantee',
    desc: 'We stand behind every service. If you\'re not satisfied, we\'ll re-do the job for free or issue a full refund.',
    points: ['30-Day Service Guarantee', '24/7 Customer Support', 'Instant Refund Policy'],
  },
];

export default function WhyChooseUsSection() {
  const ref     = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);

  return (
    <section ref={ref} className="py-20 px-4" style={{ background: '#fff' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-14 reveal ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-3"
            style={{ background: '#d1fae5', color: '#065f46' }}>Why UrbanServices</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            Why <span style={{ color: '#10b981' }}>Choose Us?</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            We don't just connect you with service providers — we guarantee your peace of mind.
          </p>
        </div>

        {/* USP Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {USPS.map((u, i) => (
            <div
              key={u.title}
              className={`reveal ${visible ? 'visible' : ''} rounded-2xl p-8 group transition-all duration-300 hover:shadow-xl`}
              style={{
                background: '#fff',
                border: '1.5px solid #f3f4f6',
                transitionDelay: `${i * 120}ms`,
              }}
            >
              {/* Icon */}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110"
                style={{ background: u.bg, color: u.color }}
              >
                {u.icon}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">{u.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-5">{u.desc}</p>

              {/* Bullet points */}
              <ul className="space-y-2">
                {u.points.map(pt => (
                  <li key={pt} className="flex items-center gap-2 text-sm text-gray-600">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-gray-900 dark:text-white flex-shrink-0 text-[10px] font-bold"
                      style={{ background: u.color }}
                    >✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
