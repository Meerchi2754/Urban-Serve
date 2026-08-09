import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Youtube } from 'lucide-react';

const LINKS = {
  Company:  [{ label:'About Us', to:'/about' },{ label:'Careers', to:'/careers' },{ label:'Blog', to:'/blog' },{ label:'Press', to:'/press' }],
  Services: [{ label:'Home Cleaning', to:'/services?category=cleaning' },{ label:'Plumbing', to:'/services?category=plumbing' },{ label:'Electrical', to:'/services?category=electrical' },{ label:'Painting', to:'/services?category=painting' }],
  Support:  [{ label:'Help Center', to:'/help' },{ label:'FAQ', to:'/faq' },{ label:'Contact Us', to:'/contact' },{ label:'Track Booking', to:'/bookings' }],
  Legal:    [{ label:'Terms of Service', to:'/terms' },{ label:'Privacy Policy', to:'/privacy' },{ label:'Cookie Policy', to:'/cookies' },{ label:'Refund Policy', to:'/refunds' }],
};

const SOCIALS = [
  { icon: <Facebook size={18} />,  href:'#', label:'Facebook' },
  { icon: <Twitter size={18} />,   href:'#', label:'Twitter' },
  { icon: <Instagram size={18} />, href:'#', label:'Instagram' },
  { icon: <Linkedin size={18} />,  href:'#', label:'LinkedIn' },
  { icon: <Youtube size={18} />,   href:'#', label:'YouTube' },
];

export default function FooterSection() {
  return (
    <footer style={{ background: '#0f172a', color: '#94a3b8' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8">
        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12"
          style={{ borderBottom: '1px solid #1e293b' }}>

          {/* Brand col - 2 cols wide */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-900 dark:text-white font-bold"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
              >U</div>
              <span className="font-extrabold text-xl text-gray-900 dark:text-white tracking-tight">
                Urban<span style={{ color: '#818cf8' }}>Services</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-5 max-w-xs">
              India's most trusted platform connecting home-owners with verified service professionals across 48+ cities.
            </p>
            {/* Contact info */}
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin size={14} style={{ color: '#6366f1' }} />
                <span>301, Pinnacle Tower, SG Highway, Ahmedabad</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} style={{ color: '#10b981' }} />
                <a href="tel:+919054605827" className="hover:text-gray-900 dark:text-white transition-colors">+91 90546 05827</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} style={{ color: '#f59e0b' }} />
                <a href="mailto:support@urbanservices.in" className="hover:text-gray-900 dark:text-white transition-colors">support@urbanservices.in</a>
              </div>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([heading, items]) => (
            <div key={heading}>
              <h4 className="text-gray-900 dark:text-white text-sm font-semibold mb-4">{heading}</h4>
              <ul className="space-y-2.5">
                {items.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm hover:text-gray-900 dark:text-white transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8">
          <p className="text-xs text-center sm:text-left">
            © {new Date().getFullYear()} UrbanServices Pvt. Ltd. All rights reserved.
          </p>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {SOCIALS.map(s => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110"
                style={{ background: '#1e293b', color: '#94a3b8' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#6366f1'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#1e293b'; (e.currentTarget as HTMLElement).style.color = '#94a3b8'; }}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
