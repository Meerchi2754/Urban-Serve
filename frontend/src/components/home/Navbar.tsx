import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const NAVLINKS = [
  { label: 'Home',     to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Providers',to: '/providers' },
  { label: 'About',    to: '/about' },
  { label: 'Contact',  to: '/contact' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navBg = scrolled
    ? 'bg-white/95 dark:bg-[#0E0F12]/95 backdrop-blur-md shadow-md border-b border-gray-200 dark:border-[#2A2D3A]'
    : 'bg-transparent';

  const linkColor = scrolled 
    ? 'text-gray-700 dark:text-[#A1A1AA] hover:text-indigo-600 dark:hover:text-white' 
    : 'text-white/90 hover:text-gray-900 dark:hover:text-white';

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${navBg}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-900 dark:text-white text-sm font-bold"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
          >U</div>
          <span className={`font-extrabold text-lg tracking-tight transition-colors ${scrolled ? 'text-gray-800' : 'text-white'}`}>
            Urban<span style={{ color: '#818cf8' }}>Services</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          {NAVLINKS.map(l => (
            <Link
              key={l.label}
              to={l.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${linkColor}`}
            >{l.label}</Link>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors border ${
              scrolled 
                ? 'bg-gray-100 dark:bg-[#1E2029] text-gray-500 dark:text-[#A1A1AA] border-gray-200 dark:border-[#2A2D3A] hover:text-gray-900 dark:hover:text-white' 
                : 'bg-white/10 dark:bg-black/20 text-white border-white/20 hover:bg-white/20'
            }`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => navigate('/login')}
            className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
              scrolled ? 'text-gray-600 hover:text-indigo-600' : 'text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >Log In</button>
          <button
            onClick={() => navigate('/signup')}
            className="text-sm font-semibold px-5 py-2 rounded-xl text-gray-900 dark:text-white transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
          >Get Started</button>
        </div>

        {/* Mobile hamburger */}
        <button
          className={`md:hidden p-2 rounded-lg transition-colors ${scrolled ? 'text-gray-700' : 'text-white'}`}
          onClick={() => setMobileOpen(p => !p)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-[#151821] border-t border-gray-100 dark:border-[#2A2D3A] px-4 pb-4 pt-2 shadow-xl">
          {NAVLINKS.map(l => (
            <Link
              key={l.label}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-sm font-medium text-gray-700 dark:text-[#A1A1AA] hover:text-indigo-600 dark:hover:text-white border-b border-gray-50 dark:border-[#2A2D3A]/50 last:border-0"
            >{l.label}</Link>
          ))}
          <div className="flex flex-col gap-3 mt-4">
            <button
              onClick={() => {
                toggleTheme();
                setMobileOpen(false);
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-[#2A2D3A] text-gray-600 dark:text-[#A1A1AA]"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <div className="flex gap-3">
              <button className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-[#2A2D3A] text-gray-600 dark:text-[#A1A1AA]">Log In</button>
              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-900 dark:text-white"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
              >Get Started</button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
