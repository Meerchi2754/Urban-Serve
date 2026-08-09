import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ArrowRight, CheckCircle, Star, Zap } from 'lucide-react';
import { SERVICE_SUGGESTIONS, LOCATIONS } from '../../data/homeData';

const TRUST_BADGES = [
  { icon: <CheckCircle size={14} />, text: '5000+ Verified Providers', color: '#10b981', delay: 'float-slow' },
  { icon: <Star size={14} />,        text: '4.8★ Average Rating',       color: '#f59e0b', delay: 'float-med'  },
  { icon: <Zap size={14} />,         text: '10k+ Services Completed',   color: '#6366f1', delay: 'float-fast' },
];

export default function HeroSection() {
  const [query, setQuery]                 = useState('');
  const [location, setLocation]           = useState('Ahmedabad');
  const [showLoc, setShowLoc]             = useState(false);
  const [suggestions, setSuggestions]     = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const inputRef  = useRef<HTMLInputElement>(null);
  const locRef    = useRef<HTMLDivElement>(null);

  // Filter suggestions
  useEffect(() => {
    if (query.trim().length < 1) { setSuggestions([]); setShowSuggestions(false); return; }
    const filtered = SERVICE_SUGGESTIONS.filter(s =>
      s.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);
    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
  }, [query]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!inputRef.current?.parentElement?.contains(e.target as Node)) setShowSuggestions(false);
      if (!locRef.current?.contains(e.target as Node)) setShowLoc(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (q = query) => {
    navigate(`/services?q=${encodeURIComponent(q)}&location=${encodeURIComponent(location)}`);
  };

  return (
    <section
      className="hero-bg relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 pt-16"
    >
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-[0.08]"
          style={{ background: 'radial-gradient(circle,#a5b4fc,transparent)', filter: 'blur(40px)' }} />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full opacity-[0.08]"
          style={{ background: 'radial-gradient(circle,#c4b5fd,transparent)', filter: 'blur(60px)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle,#818cf8,transparent)', filter: 'blur(80px)' }} />
        {/* Grid dots */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Hero Content */}
      <div className="relative max-w-4xl w-full mx-auto text-center z-10">
        {/* Sub-label */}
        <div className="fade-in-up inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-1.5 rounded-full text-indigo-100 text-sm font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          India's #1 Urban Services Platform
        </div>

        {/* Headline */}
        <h1 className="fade-in-up delay-100 text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
          Quality Services,{' '}
          <span style={{ background: 'linear-gradient(90deg,#a5b4fc,#c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Trusted Providers
          </span>
          ,<br />One Platform
        </h1>
        <p className="fade-in-up delay-200 text-indigo-200 text-lg md:text-xl max-w-2xl mx-auto mb-10">
          Book verified professionals for home services, repairs, and more — at transparent prices.
        </p>

        {/* ── Search Bar ── */}
        <div className="fade-in-up delay-300 relative max-w-3xl mx-auto">
          <div
            className="flex flex-col sm:flex-row items-stretch bg-white rounded-2xl shadow-2xl overflow-visible"
            style={{ padding: '6px' }}
          >
            {/* Search input */}
            <div className="relative flex-1 flex items-center px-3 py-1" ref={inputRef}>
              <Search size={18} className="text-indigo-400 flex-shrink-0 mr-2" />
              <input
                id="hero-search"
                type="text"
                placeholder="What service are you looking for?"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                className="flex-1 outline-none text-gray-800 text-sm sm:text-base placeholder:text-gray-500 dark:text-gray-400 bg-transparent"
              />
              {/* Autocomplete dropdown */}
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl z-50 overflow-hidden"
                  style={{ border: '1px solid #e5e7eb' }}>
                  {suggestions.map(s => (
                    <button
                      key={s}
                      onClick={() => { setQuery(s); setShowSuggestions(false); handleSearch(s); }}
                      className="suggestion-item w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition-colors"
                    >
                      <Search size={14} className="text-indigo-400" /> {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-gray-200 my-2" />

            {/* Location selector */}
            <div className="relative flex items-center px-3 py-1" ref={locRef}>
              <MapPin size={16} className="text-indigo-500 flex-shrink-0 mr-1.5" />
              <button
                onClick={() => setShowLoc(p => !p)}
                className="text-sm text-gray-700 font-medium whitespace-nowrap flex items-center gap-1 outline-none"
              >
                {location}
                <svg className="w-3 h-3 text-gray-500 dark:text-gray-400 ml-0.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.44l3.71-4.21a.75.75 0 111.12 1l-4.25 4.83a.75.75 0 01-1.12 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd"/></svg>
              </button>
              {showLoc && (
                <div className="absolute top-full right-0 mt-2 w-44 bg-white rounded-xl shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto"
                  style={{ border: '1px solid #e5e7eb' }}>
                  {LOCATIONS.map(l => (
                    <button
                      key={l}
                      onClick={() => { setLocation(l); setShowLoc(false); }}
                      className="suggestion-item w-full text-left px-4 py-2.5 text-sm text-gray-700 transition-colors flex items-center justify-between"
                    >
                      {l}
                      {l === location && <CheckCircle size={14} className="text-indigo-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search button */}
            <button
              id="hero-search-btn"
              onClick={() => handleSearch()}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-gray-900 dark:text-white font-semibold text-sm sm:text-base transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
            >
              Find Services <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Popular searches */}
        <div className="fade-in-up delay-400 flex flex-wrap justify-center gap-2 mt-5">
          <span className="text-indigo-300 text-xs mr-1 self-center">Popular:</span>
          {['Home Cleaning','AC Service','Plumbing','Painting','Pest Control'].map(s => (
            <button
              key={s}
              onClick={() => handleSearch(s)}
              className="px-3 py-1 rounded-full text-xs text-gray-900 dark:text-white/80 border border-white/20 hover:bg-white/10 transition-colors"
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Floating Trust Badges */}
      <div className="fade-in-up delay-500 flex flex-wrap justify-center gap-4 mt-14 relative z-10">
        {TRUST_BADGES.map(b => (
          <div
            key={b.text}
            className={`${b.delay} flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2.5 rounded-full`}
          >
            <span style={{ color: b.color }}>{b.icon}</span>
            <span className="text-gray-900 dark:text-white/90 text-xs font-medium">{b.text}</span>
          </div>
        ))}
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-50">
        <span className="text-gray-900 dark:text-white text-xs">Scroll to explore</span>
        <div className="w-5 h-8 border-2 border-white/40 rounded-full flex justify-center pt-1.5">
          <div className="w-1 h-2 bg-white rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
