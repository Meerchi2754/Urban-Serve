import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  CheckCircle, Star, Shield, Clock, ArrowRight, 
  Sparkles, Home, Scissors, Dumbbell, ChefHat,
  Twitter, Instagram, Linkedin, Sun, Moon
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] text-gray-900 dark:text-[#F5F5F7]">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 dark:bg-[#0E0F12]/80 backdrop-blur-lg border-b border-gray-200 dark:border-[#2A2D3A] z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-bold"
            >
              Urban Rozgar
            </motion.div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#services" className="text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Services</a>
              <a href="#how-it-works" className="text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">How It Works</a>
              <a href="#trust" className="text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Trust & Safety</a>
              <Link to="/contact" className="text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Contact</Link>
            </div>

            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 mr-2 rounded-lg bg-gray-100 dark:bg-[#1E2029] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-200 dark:border-[#2A2D3A]"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <Link
                to="/login"
                className="text-gray-900 dark:text-[#F5F5F7] hover:text-[#FF6A3D] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-6 py-2 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white rounded-lg transition-all duration-200 font-semibold"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 -left-48 w-96 h-96 bg-[#FF6A3D] opacity-20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-[#2EE6A6] opacity-20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          {/* Trust Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center gap-2 mb-8"
          >
            <CheckCircle className="w-5 h-5 text-[#2EE6A6]" />
            <span className="text-gray-500 dark:text-[#A1A1AA]">Verified Excellence. Every Service.</span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold text-center mb-6 leading-tight text-gray-900 dark:text-white"
          >
            Premium services,<br />
            delivered with<br />
            <span className="text-[#FF6A3D]">intelligence</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl text-gray-500 dark:text-[#A1A1AA] text-center max-w-3xl mx-auto mb-12"
          >
            Connect with vetted professionals who understand quality. From home maintenance to lifestyle experiences—every detail matters.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/register"
              className="px-8 py-4 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white rounded-lg transition-all duration-200 font-semibold flex items-center gap-2 group"
            >
              Explore Services
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="px-8 py-4 bg-white dark:bg-transparent border border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D] text-gray-900 dark:text-[#F5F5F7] rounded-lg transition-all duration-200 font-semibold shadow-sm dark:shadow-none">
              Watch How It Works
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="grid grid-cols-3 gap-8 mt-20 max-w-4xl mx-auto"
          >
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-[#FF6A3D] mb-2">98%</div>
              <div className="text-gray-500 dark:text-[#A1A1AA]">Service Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-[#2EE6A6] mb-2">2.4M+</div>
              <div className="text-gray-500 dark:text-[#A1A1AA]">Services Completed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-[#FF6A3D] mb-2">24/7</div>
              <div className="text-gray-500 dark:text-[#A1A1AA]">Support Available</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4 bg-gray-100 dark:bg-[#0E0F12]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-[#FF6A3D] uppercase tracking-wider text-sm mb-2"
              >
                POPULAR CATEGORIES
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white"
              >
                Services crafted for<br />your lifestyle
              </motion.h2>
            </div>
            <Link
              to="/services"
              className="hidden md:flex items-center gap-2 text-gray-600 dark:text-[#F5F5F7] hover:text-[#FF6A3D] transition-colors"
            >
              View All Services
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Home Care',
                description: 'Deep cleaning, maintenance, and organization services for your perfect space.',
                rating: 4.9,
                price: '₹80/session',
                icon: Home,
                image: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=800&auto=format&fit=crop',
              },
              {
                title: 'Personal Styling',
                description: 'Wardrobe curation and style consultations with fashion experts.',
                rating: 5.0,
                price: '₹140/session',
                icon: Scissors,
                image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop',
              },
              {
                title: 'Wellness',
                description: 'Personal training, nutrition coaching, and holistic wellness programs.',
                rating: 4.8,
                price: '₹70/session',
                icon: Dumbbell,
                image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&auto=format&fit=crop',
              },
            ].map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="group bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl overflow-hidden hover:border-[#FF6A3D] transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 dark:from-[#151821] to-transparent" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3 text-gray-900 dark:text-white">
                    <h3 className="text-2xl font-bold">{service.title}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-[#FF6A3D] fill-[#FF6A3D]" />
                      <span className="font-semibold">{service.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-500 dark:text-[#A1A1AA] mb-4">{service.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 dark:text-[#A1A1AA]">From <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold">{service.price}</span></span>
                    <div className="flex items-center gap-1 text-[#2EE6A6] text-sm">
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="trust" className="py-20 px-4 bg-gray-50 dark:bg-[#0E0F12]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-[#2EE6A6] uppercase tracking-wider text-sm mb-4">TRUST & INTELLIGENCE</p>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
                Every service backed by<br />our confidence score
              </h2>
              <p className="text-gray-500 dark:text-[#A1A1AA] text-lg mb-8">
                We analyze 47+ data points to match you with the right professional. Background checks, skill verification, customer history—all working to ensure your peace of mind.
              </p>

              <div className="space-y-6">
                {[
                  {
                    icon: Shield,
                    title: 'Verified Identity',
                    description: 'Government ID verification and background screening for every provider.',
                  },
                  {
                    icon: Star,
                    title: 'Skill Validation',
                    description: 'Certifications, portfolio reviews, and practical assessments.',
                  },
                  {
                    icon: CheckCircle,
                    title: 'Insurance Coverage',
                    description: 'Comprehensive liability protection on every booking.',
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="w-12 h-12 bg-[#FF6A3D]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-6 h-6 text-[#FF6A3D]" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-[#F5F5F7] font-semibold mb-1">{item.title}</h3>
                      <p className="text-gray-500 dark:text-[#A1A1AA]">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8"
            >
              <div className="flex items-center gap-4 mb-6">
                <img
                  src="https://i.pravatar.cc/150?img=12"
                  alt="Provider"
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h3 className="text-gray-900 dark:text-[#F5F5F7] font-semibold text-lg">Marcus Chen</h3>
                  <p className="text-gray-500 dark:text-[#A1A1AA]">Interior Designer</p>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-4xl font-bold text-[#2EE6A6]">96</div>
                  <div className="text-gray-500 dark:text-[#A1A1AA] text-sm">Confidence Score</div>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Skill Verification', value: 98 },
                  { label: 'Customer Rating', value: 95 },
                  { label: 'Reliability Score', value: 94 },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-500 dark:text-[#A1A1AA]">{metric.label}</span>
                      <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold">{metric.value}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-[#2A2D3A] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${metric.value}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-[#2EE6A6] rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
                <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-4">342 completed projects</p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-[#FF6A3D]">100%</div>
                    <div className="text-gray-500 dark:text-[#A1A1AA] text-xs">Background Checked</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#2EE6A6]">$2M</div>
                    <div className="text-gray-500 dark:text-[#A1A1AA] text-xs">Insurance Coverage</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#FF6A3D]">24/7</div>
                    <div className="text-gray-500 dark:text-[#A1A1AA] text-xs">Support Team</div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <span className="text-[#2EE6A6] text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Active since 2021
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 bg-gray-50 dark:bg-[#0E0F12]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#FF6A3D] uppercase tracking-wider text-sm mb-4">SIMPLE PROCESS</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Book with confidence<br />in three steps
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                number: '01',
                title: 'Describe Your Need',
                description: 'Tell us what you need. Our intelligent brief helps capture every detail that matters.',
                color: 'FF6A3D',
              },
              {
                number: '02',
                title: 'Get Matched',
                description: 'We analyze and connect you with the perfect provider based on your requirements.',
                color: '2EE6A6',
              },
              {
                number: '03',
                title: 'Experience Excellence',
                description: 'Sit back while your chosen professional delivers outstanding results.',
                color: 'FF6A3D',
              },
            ].map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center"
              >
                <div className={`w-20 h-20 mx-auto mb-6 bg-[#${step.color}]/20 rounded-2xl flex items-center justify-center`}>
                  <span className={`text-3xl font-bold text-[#${step.color}]`}>{step.number}</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">{step.title}</h3>
                <p className="text-gray-500 dark:text-[#A1A1AA]">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-[#0E0F12]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#2EE6A6] uppercase tracking-wider text-sm mb-4">CUSTOMER STORIES</p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
              Trusted by professionals<br />who value quality
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                text: "The confidence score system gave me peace of mind. I know exactly who was coming to my home and their expertise level before booking.",
                author: "Sarah Mitchell",
                role: "Product Manager",
                avatar: "https://i.pravatar.cc/150?img=1",
              },
              {
                text: "Finally, a platform that understands quality service. The providers are exceptional, and the booking process is seamless.",
                author: "David Park",
                role: "Entrepreneur",
                avatar: "https://i.pravatar.cc/150?img=3",
              },
              {
                text: "UrbanRozgar transformed how I manage my home. Every service provider has been professional, skilled, and trustworthy.",
                author: "Emma Rodriguez",
                role: "Creative Director",
                avatar: "https://i.pravatar.cc/150?img=5",
              },
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-6 hover:border-[#FF6A3D] transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-[#FF6A3D] fill-[#FF6A3D]" />
                  ))}
                </div>
                <p className="text-gray-900 dark:text-[#F5F5F7] mb-6">{testimonial.text}</p>
                <div className="flex items-center gap-3">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="text-gray-900 dark:text-[#F5F5F7] font-semibold">{testimonial.author}</div>
                    <div className="text-gray-500 dark:text-[#A1A1AA] text-sm">{testimonial.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-[#0E0F12]">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-6xl font-bold mb-6 text-gray-900 dark:text-white">
            Ready to experience<br />premium service?
          </h2>
          <p className="text-xl text-gray-500 dark:text-[#A1A1AA] mb-8">
            Join thousands of professionals who trust Urban Rozgar for their lifestyle needs.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-4 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white rounded-lg transition-all duration-200 font-semibold text-lg"
          >
            Start Your First Booking
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#0A0B0E] border-t border-gray-200 dark:border-[#2A2D3A] py-12 px-4 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Urban Rozgar</h3>
              <p className="text-gray-500 dark:text-[#A1A1AA] mb-4">
                Premium on-demand services for the modern professional. Quality, trust, and intelligence in every booking.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-white dark:bg-[#151821] hover:bg-[#FF6A3D] rounded-lg flex items-center justify-center transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white dark:bg-[#151821] hover:bg-[#FF6A3D] rounded-lg flex items-center justify-center transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white dark:bg-[#151821] hover:bg-[#FF6A3D] rounded-lg flex items-center justify-center transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Services</h4>
              <ul className="space-y-2 text-gray-500 dark:text-[#A1A1AA]">
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Home Care</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Personal Styling</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Wellness</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Private Chef</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Company</h4>
              <ul className="space-y-2 text-gray-500 dark:text-[#A1A1AA]">
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Press</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Blog</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Support</h4>
              <ul className="space-y-2 text-gray-500 dark:text-[#A1A1AA]">
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Trust & Safety</a></li>
                <li><Link to="/contact" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Contact Us</Link></li>
                <li><Link to="/register?role=provider" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Become a Provider</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-200 dark:border-[#2A2D3A] flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 dark:text-[#A1A1AA] text-sm">© 2024 Urban Rozgar. All rights reserved.</p>
            <div className="flex gap-6 text-gray-500 dark:text-[#A1A1AA] text-sm">
              <a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-900 dark:text-[#F5F5F7] transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
