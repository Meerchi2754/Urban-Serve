import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { useInView } from '../../hooks/useInView';

export default function CTASection() {
  const ref     = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const navigate = useNavigate();

  return (
    <section
      ref={ref}
      className="py-20 px-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#6d28d9 100%)' }}
    >
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle,#a5b4fc,transparent)' }} />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle,#c4b5fd,transparent)' }} />
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className={`max-w-4xl mx-auto text-center relative z-10 reveal ${visible ? 'visible' : ''}`}>
        {/* Label */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-1.5 rounded-full text-indigo-100 text-sm font-medium mb-6">
          🚀 Join 50,000+ happy customers today
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
          Ready to Book Your<br />
          <span style={{ color: '#c4b5fd' }}>Next Service?</span>
        </h2>
        <p className="text-indigo-200 text-lg max-w-xl mx-auto mb-10">
          Get instant access to thousands of verified professionals — or grow your business by becoming a provider.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button
            id="cta-get-started"
            onClick={() => navigate('/services')}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-gray-900 dark:text-white transition-all hover:shadow-2xl hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.3)' }}
          >
            Get Started <ArrowRight size={18} />
          </button>

          <button
            id="cta-become-provider"
            onClick={() => navigate('/provider/signup')}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-base transition-all hover:shadow-2xl hover:scale-105 active:scale-95"
            style={{ background: '#fff', color: '#4f46e5' }}
          >
            <Briefcase size={18} /> Become a Provider
          </button>
        </div>

        {/* Trust line */}
        <p className="text-indigo-300 text-sm mt-8">
          ✔ No hidden fees &nbsp;·&nbsp; ✔ Cancel anytime &nbsp;·&nbsp; ✔ 100% satisfaction guarantee
        </p>
      </div>
    </section>
  );
}
