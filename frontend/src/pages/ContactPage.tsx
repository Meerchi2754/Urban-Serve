import { useState, useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {
  MapPin, Phone, Mail, Clock, ChevronDown,
  Send, CheckCircle, ExternalLink, MessageCircle, X,
  HelpCircle, LifeBuoy, FileText, Shield, Loader2
} from 'lucide-react';

/* ─────────────── Types ─────────────── */
interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}
interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

/* ─────────────── Validation ─────────────── */
function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = 'Full name is required';
  if (!data.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address';
  }
  if (data.phone && !/^[+\d\s\-()]{7,15}$/.test(data.phone)) {
    errors.phone = 'Enter a valid phone number';
  }
  if (!data.subject) errors.subject = 'Please select a subject';
  if (!data.message.trim()) {
    errors.message = 'Message is required';
  } else if (data.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters';
  }
  return errors;
}

/* ─────────────── WhatsApp Chat Widget ─────────────── */
function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const PHONE = '919054605827'; // replace with real number

  const send = () => {
    const text = message.trim() || 'Hello! I need some help.';
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className="bg-white rounded-2xl shadow-2xl w-80 overflow-hidden"
          style={{ border: '1px solid #e5e7eb' }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3" style={{ background: 'linear-gradient(135deg,#25d366,#128C7E)' }}>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <MessageCircle size={20} className="text-gray-900 dark:text-white" />
            </div>
            <div className="flex-1">
              <p className="text-gray-900 dark:text-white font-semibold text-sm">UrbanServices Support</p>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse"></span>
                <p className="text-green-100 text-xs">Typically replies instantly</p>
              </span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-gray-900 dark:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Chat bubble */}
          <div className="px-4 py-4" style={{ background: '#e5ddd5' }}>
            <div className="bg-white rounded-xl rounded-tl-none px-3 py-2 shadow-sm max-w-[85%]">
              <p className="text-gray-700 text-sm">👋 Hi there! How can we help you today?</p>
              <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">UrbanServices Team</p>
            </div>
          </div>

          {/* Input */}
          <div className="px-4 py-3 bg-white flex items-center gap-2">
            <input
              className="flex-1 text-sm border border-gray-200 rounded-full px-3 py-2 outline-none focus:border-green-400 transition-colors"
              placeholder="Type a message..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <button
              onClick={send}
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-900 dark:text-white flex-shrink-0 transition-transform hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg,#25d366,#128C7E)' }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setOpen(p => !p)}
        className="w-14 h-14 rounded-full flex items-center justify-center text-gray-900 dark:text-white shadow-xl transition-all duration-300 hover:scale-110 active:scale-95"
        style={{ background: 'linear-gradient(135deg,#25d366,#128C7E)' }}
        aria-label="Open WhatsApp chat"
      >
        {open
          ? <X size={24} />
          : <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
        }
      </button>

      {/* Pulse ring when closed */}
      {!open && (
        <span className="absolute bottom-0 right-0 w-14 h-14 rounded-full animate-ping opacity-30 pointer-events-none"
          style={{ background: '#25d366' }}
        />
      )}
    </div>
  );
}

/* ─────────────── Field Components ─────────────── */
interface FieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}
function Field({ label, error, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1 mt-0.5">
          <span className="inline-block w-1 h-1 rounded-full bg-red-500"></span>
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  'w-full px-4 py-3 rounded-xl border text-sm text-gray-800 bg-white ' +
  'outline-none transition-all duration-200 placeholder:text-gray-500 dark:text-gray-400 ' +
  'focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 ';

/* ─────────────── Contact Form ─────────────── */
function ContactForm() {
  const initialData: FormData = { name: '', email: '', phone: '', subject: '', message: '' };
  const [formData, setFormData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData(p => ({ ...p, [field]: e.target.value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(formData);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/contact/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Server error');
      toast.success('Message sent! We\'ll get back to you soon 🎉');
      setFormData(initialData);
      setSubmitted(true);
    } catch {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-6 h-full gap-6">
        <div className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
          <CheckCircle size={40} className="text-gray-900 dark:text-white" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Message Sent!</h3>
          <p className="text-gray-500 max-w-xs">
            We'll get back to you soon. Our team typically responds within 24 hours.
          </p>
        </div>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-2 px-6 py-3 rounded-xl text-sm font-semibold text-gray-900 dark:text-white transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-95"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
        >
          Send Another Message
        </button>
      </div>
    );
  }

  const errorBorder = 'border-red-300 focus:ring-red-200 focus:border-red-400';
  const normalBorder = 'border-gray-200 hover:border-indigo-300';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {/* Name */}
      <Field label="Full Name" error={errors.name} required>
        <input
          id="contact-name"
          type="text"
          placeholder="John Doe"
          value={formData.name}
          onChange={set('name')}
          className={inputBase + (errors.name ? errorBorder : normalBorder)}
        />
      </Field>

      {/* Email + Phone row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Email Address" error={errors.email} required>
          <input
            id="contact-email"
            type="email"
            placeholder="john@example.com"
            value={formData.email}
            onChange={set('email')}
            className={inputBase + (errors.email ? errorBorder : normalBorder)}
          />
        </Field>
        <Field label="Phone Number" error={errors.phone}>
          <input
            id="contact-phone"
            type="tel"
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={set('phone')}
            className={inputBase + (errors.phone ? errorBorder : normalBorder)}
          />
        </Field>
      </div>

      {/* Subject dropdown */}
      <Field label="Subject" error={errors.subject} required>
        <div className="relative">
          <select
            id="contact-subject"
            value={formData.subject}
            onChange={set('subject')}
            className={inputBase + (errors.subject ? errorBorder : normalBorder) + ' appearance-none pr-10 cursor-pointer'}
          >
            <option value="">Select a subject</option>
            <option value="general">General Inquiry</option>
            <option value="complaint">Complaint</option>
            <option value="feature">Feature Request</option>
            <option value="other">Other</option>
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 pointer-events-none" />
        </div>
      </Field>

      {/* Message */}
      <Field label="Your Message" error={errors.message} required>
        <textarea
          id="contact-message"
          placeholder="Tell us how we can help you..."
          rows={5}
          value={formData.message}
          onChange={set('message')}
          className={inputBase + (errors.message ? errorBorder : normalBorder) + ' resize-none leading-relaxed'}
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 self-end">{formData.message.length} chars</p>
      </Field>

      {/* Submit */}
      <button
        id="contact-submit"
        type="submit"
        disabled={loading}
        className="mt-1 w-full py-3.5 rounded-xl font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-lg hover:opacity-95 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
        style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
      >
        {loading
          ? <><Loader2 size={18} className="animate-spin" /> Sending…</>
          : <><Send size={18} /> Send Message</>
        }
      </button>
    </form>
  );
}

/* ─────────────── Info Card ─────────────── */
function InfoCard() {
  const details = [
    {
      icon: <MapPin size={20} />,
      label: 'Address',
      value: '301, Pinnacle Business Tower, SG Highway, Ahmedabad, Gujarat 380015',
      color: '#6366f1',
    },
    {
      icon: <Phone size={20} />,
      label: 'Phone',
      value: '+91 98765 43210',
      href: 'tel:+919876543210',
      color: '#10b981',
    },
    {
      icon: <Mail size={20} />,
      label: 'Email',
      value: 'support@urbanservices.in',
      href: 'mailto:support@urbanservices.in',
      color: '#f59e0b',
    },
    {
      icon: <Clock size={20} />,
      label: 'Business Hours',
      value: 'Mon–Sat: 9:00 AM – 7:00 PM\nSun: 10:00 AM – 4:00 PM',
      color: '#ef4444',
    },
  ];

  return (
    <div className="rounded-2xl overflow-hidden shadow-md" style={{ border: '1px solid #e5e7eb' }}>
      {/* Card header */}
      <div className="px-6 py-5" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Get In Touch</h3>
        <p className="text-indigo-200 text-sm mt-0.5">We're here to help you</p>
      </div>

      <div className="bg-white divide-y divide-gray-100">
        {details.map(d => (
          <div key={d.label} className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ background: `${d.color}18`, color: d.color }}
            >
              {d.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{d.label}</p>
              {d.href
                ? <a href={d.href} className="text-sm font-medium text-gray-800 hover:text-indigo-600 transition-colors">
                    {d.value}
                  </a>
                : <p className="text-sm font-medium text-gray-800 whitespace-pre-line">{d.value}</p>
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── Map ─────────────── */
function MapEmbed() {
  return (
    <div className="rounded-2xl overflow-hidden shadow-md" style={{ border: '1px solid #e5e7eb' }}>
      <div className="px-5 py-3 bg-white flex items-center justify-between" style={{ borderBottom: '1px solid #f3f4f6' }}>
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-indigo-500" />
          <span className="text-sm font-semibold text-gray-700">Our Office Location</span>
        </div>
        <a
          href="https://maps.google.com/?q=SG+Highway+Ahmedabad"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
        >
          Open in Maps <ExternalLink size={12} />
        </a>
      </div>
      <iframe
        title="Office Location – UrbanServices"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.9013439836614!2d72.50518!3d23.027578!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e84f882210a69%3A0x4d1d04e6a8543f73!2sSG%20Highway%2C%20Ahmedabad%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
        width="100%"
        height="260"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

/* ─────────────── Quick Links ─────────────── */
function QuickLinks() {
  const links = [
    { label: 'FAQ', icon: <HelpCircle size={16} />, href: '/faq', color: '#6366f1' },
    { label: 'Help Center', icon: <LifeBuoy size={16} />, href: '/help', color: '#10b981' },
    { label: 'Terms of Service', icon: <FileText size={16} />, href: '/terms', color: '#f59e0b' },
    { label: 'Privacy Policy', icon: <Shield size={16} />, href: '/privacy', color: '#ef4444' },
  ];

  return (
    <div className="rounded-2xl bg-white shadow-md overflow-hidden" style={{ border: '1px solid #e5e7eb' }}>
      <div className="px-6 py-4" style={{ borderBottom: '1px solid #f3f4f6' }}>
        <h3 className="text-sm font-semibold text-gray-700">Quick Links</h3>
      </div>
      <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-gray-100">
        {links.map(l => (
          <a
            key={l.label}
            href={l.href}
            className="flex items-center gap-2.5 px-5 py-4 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all duration-150 group"
          >
            <span className="transition-transform duration-150 group-hover:scale-110" style={{ color: l.color }}>
              {l.icon}
            </span>
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── Main Page ─────────────── */
export default function ContactPage() {
  // Scroll to top on mount
  const topRef = useRef<HTMLDivElement>(null);
  useEffect(() => { topRef.current?.scrollIntoView({ behavior: 'smooth' }); }, []);

  return (
    <div ref={topRef} className="min-h-screen" style={{ background: 'linear-gradient(160deg,#f0f4ff 0%,#faf5ff 40%,#f0fdf4 100%)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' },
          success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
        }}
      />

      {/* ── Hero Banner ── */}
      <div
        className="relative overflow-hidden py-20 px-6"
        style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#6d28d9 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 -translate-y-1/2 translate-x-1/3"
          style={{ background: 'radial-gradient(circle,#a5b4fc,transparent)' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 translate-y-1/2 -translate-x-1/4"
          style={{ background: 'radial-gradient(circle,#c4b5fd,transparent)' }} />

        <div className="relative max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-indigo-200 text-sm mb-6">
            <a href="/" className="hover:text-gray-900 dark:text-white transition-colors">Home</a>
            <span>/</span>
            <span className="text-gray-900 dark:text-white font-medium">Contact Us</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-indigo-100 text-xs font-medium mb-4">
                <MessageCircle size={14} />
                We'd love to hear from you
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight">
                Contact <span className="text-indigo-200">Us</span>
              </h1>
              <p className="mt-3 text-indigo-200 text-lg max-w-lg">
                Have a question or need support? Drop us a message — our team responds within 24 hours.
              </p>
            </div>

            {/* Stat chips */}
            <div className="flex gap-4 flex-shrink-0">
              {[
                { label: 'Avg. Response', value: '< 2 hrs' },
                { label: 'Satisfaction', value: '98%' },
              ].map(s => (
                <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-4 text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                  <p className="text-indigo-200 text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* LEFT – Contact Form (3 cols) */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8" style={{ border: '1px solid #e5e7eb' }}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Send a Message</h2>
              <p className="text-gray-500 text-sm mt-1">Fill in the form below and we'll reach out shortly.</p>
            </div>
            <ContactForm />
          </div>
        </div>

        {/* RIGHT – Company Info (2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <InfoCard />
          <MapEmbed />
          <QuickLinks />
        </div>
      </div>

      {/* WhatsApp Floating Widget */}
      <WhatsAppWidget />
    </div>
  );
}
