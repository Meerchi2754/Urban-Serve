import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, ChevronRight, IndianRupee, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Service {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  images: string[];
  tags: string[];
  isActive: boolean;
  isApproved: boolean;
  category: {
    id: number;
    name: string;
  };
  provider: {
    user: {
      name: string;
      city: string;
    };
    skillLevel: string;
    confidenceScore: number;
  };
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function ServicesPage() {
  const { theme, toggleTheme } = useTheme();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  useEffect(() => {
    fetchCategories();
    fetchServices();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/v1/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchServices = async () => {
    try {
      setLoading(true);
      const params: any = { isApproved: true };
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory) params.categoryId = selectedCategory;
      if (priceRange.min) params.minPrice = priceRange.min;
      if (priceRange.max) params.maxPrice = priceRange.max;

      const response = await axios.get('http://localhost:5000/api/v1/services', { params });
      setServices(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchServices();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0F1014]">
      {/* Header */}
      <header className="bg-gray-100 dark:bg-[#1E1F26] border-b border-gray-200 dark:border-[#2A2D3A] sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-gray-900 dark:text-[#F5F5F7] hover:text-[#FF6A3D] transition-colors">
              UrbanRozgar
            </Link>
            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-200 dark:border-[#3A3D4A]"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <div className="flex items-center gap-6">
                <Link 
                  to="/consumer/dashboard" 
                  className="text-gray-500 dark:text-[#A1A1AA] hover:text-[#FF6A3D] transition-colors font-medium"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/provider/services/create" 
                  className="px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold rounded-lg transition-colors"
                >
                  List Your Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gray-100 to-gray-50 dark:from-[#1E1F26] dark:to-[#0F1014] py-16 border-b border-gray-200 dark:border-[#2A2D3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-4">
              Discover Premium Services
            </h1>
            <p className="text-xl text-gray-500 dark:text-[#A1A1AA]">
              Find verified professionals for all your needs
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-3xl mx-auto"
          >
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search for services..."
                  className="w-full pl-12 pr-4 py-4 bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl text-gray-900 dark:text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] focus:ring-2 focus:ring-[#FF6A3D]/20 transition-all shadow-sm"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-8 py-4 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[#FF6A3D]/20"
              >
                Search
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 sticky top-24 shadow-xl">
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="w-5 h-5 text-[#FF6A3D]" />
                  <h2 className="text-xl font-bold text-gray-900 dark:text-[#F5F5F7]">Filters</h2>
                </div>

                {/* Categories */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-[#F5F5F7] mb-3 uppercase tracking-wide">Categories</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setSelectedCategory(null);
                        fetchServices();
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg transition-all font-medium ${
                        selectedCategory === null
                          ? 'bg-[#FF6A3D] text-white shadow-lg shadow-[#FF6A3D]/20'
                          : 'text-gray-500 dark:text-[#A1A1AA] hover:bg-gray-200 dark:hover:bg-[#2A2D3A] hover:text-gray-900 dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      All Services
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => {
                          setSelectedCategory(category.id);
                          fetchServices();
                        }}
                        className={`w-full text-left px-4 py-2.5 rounded-lg transition-all font-medium ${
                          selectedCategory === category.id
                            ? 'bg-[#FF6A3D] text-white shadow-lg shadow-[#FF6A3D]/20'
                            : 'text-gray-500 dark:text-[#A1A1AA] hover:bg-gray-200 dark:hover:bg-[#2A2D3A] hover:text-gray-900 dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-[#F5F5F7] mb-3 uppercase tracking-wide">Price Range</h3>
                  <div className="space-y-3">
                    <input
                      type="number"
                      placeholder="Min Price"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] focus:ring-2 focus:ring-[#FF6A3D]/20 transition-all"
                    />
                    <input
                      type="number"
                      placeholder="Max Price"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] focus:ring-2 focus:ring-[#FF6A3D]/20 transition-all"
                    />
                    <button
                      onClick={handleSearch}
                      className="w-full px-4 py-2.5 bg-gray-100 dark:bg-[#2A2D3A] hover:bg-gray-200 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-[#F5F5F7] font-medium rounded-lg transition-all hover:shadow-md"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Services Grid */}
            <div className="lg:col-span-3">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="w-12 h-12 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : services.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center"
                >
                  <div className="w-16 h-16 bg-[#2A2D3A] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-500 dark:text-[#A1A1AA]" />
                  </div>
                  <p className="text-gray-900 dark:text-[#F5F5F7] text-lg font-semibold mb-2">No services found</p>
                  <p className="text-gray-500 dark:text-[#A1A1AA]">Try adjusting your filters or search terms</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {services.map((service, index) => (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        to={`/services/${service.id}`}
                        className="block bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl overflow-hidden hover:border-[#FF6A3D] hover:shadow-2xl hover:shadow-[#FF6A3D]/10 transition-all duration-300 group shadow-sm"
                      >
                        {/* Service Image */}
                        <div className="relative h-48 bg-[#2A2D3A] overflow-hidden">
                          {service.images.length > 0 ? (
                            <img
                              src={service.images[0]}
                              alt={service.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-[#2A2D3A]">
                              <span className="text-gray-500 dark:text-[#A1A1AA]">No image</span>
                            </div>
                          )}
                          <div className="absolute top-3 right-3 px-3 py-1.5 bg-[#FF6A3D] text-white text-sm font-semibold rounded-full shadow-lg">
                            {service.category.name}
                          </div>
                        </div>

                        {/* Service Info */}
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-2 group-hover:text-[#FF6A3D] transition-colors">
                            {service.title}
                          </h3>
                          <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-4 line-clamp-2">
                            {service.description}
                          </p>

                          {/* Provider Info */}
                          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-[#2A2D3A]">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                              {service.provider.user.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <p className="text-gray-900 dark:text-[#F5F5F7] text-sm font-semibold">{service.provider.user.name}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-[#A1A1AA]">
                                <MapPin className="w-3 h-3" />
                                {service.provider.user.city || 'Location not specified'}
                              </div>
                            </div>
                            <div className="px-2 py-1 bg-gray-100 dark:bg-[#2A2D3A] text-emerald-600 dark:text-[#2EE6A6] text-xs font-semibold rounded">
                              {service.provider.skillLevel}
                            </div>
                          </div>

                          {/* Tags */}
                          {service.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {service.tags.slice(0, 3).map((tag, i) => (
                                <span
                                  key={i}
                                  className="px-2.5 py-1 bg-gray-100 dark:bg-[#2A2D3A] text-gray-600 dark:text-[#A1A1AA] text-xs rounded-md font-medium"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4">
                            <div className="flex items-center gap-1 text-gray-900 dark:text-[#F5F5F7]">
                              <IndianRupee  className="w-5 h-5 text-[#2EE6A6]" />
                              <span className="text-2xl font-bold">₹{service.basePrice}</span>
                              <span className="text-sm text-gray-500 dark:text-[#A1A1AA] ml-1">onwards</span>
                            </div>
                            <div className="flex items-center gap-1 text-[#FF6A3D] group-hover:gap-2 transition-all">
                              <span className="text-sm font-semibold">View Details</span>
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
