import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, IndianRupee, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';

interface Service {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  images: string[];
  tags: string[];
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
  };
}

interface Category {
  id: number;
  name: string;
}

/**
 * Browse Services Page - For logged-in users within dashboard
 * Shows services in a clean dashboard layout
 */
export default function BrowseServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchServices();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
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

      const response = await api.get('/services', { params });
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Browse Services</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">Find the perfect service for your needs</p>
      </div>

      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for services..."
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-all"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold rounded-lg transition-all"
        >
          Search
        </button>
      </div>

      {/* Categories Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
            selectedCategory === null
              ? 'bg-[#FF6A3D] text-black dark:text-white'
              : 'bg-gray-100 dark:bg-[#1E1F26] text-gray-500  text-black dark:text-[#A1A1AA] hover:bg-gray-200 dark:hover:bg-[#2A2D3A] hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          All Services
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all text-black${
              selectedCategory === category.id
                ? 'bg-[#FF6A3D] text-white'
                : 'bg-gray-100 dark:bg-[#1E1F26] text-gray-500 dark:text-[#A1A1AA] hover:bg-gray-200 dark:hover:bg-[#2A2D3A] hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <div className="bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center">
          <Search className="w-12 h-12 text-gray-500 dark:text-[#A1A1AA] mx-auto mb-4" />
          <p className="text-gray-900 dark:text-white text-lg font-semibold mb-2">No services found</p>
          <p className="text-gray-500 dark:text-[#A1A1AA]">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Link
              key={service.id}
              to={`/consumer/services/${service.id}`}
              className="block bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl overflow-hidden hover:border-[#FF6A3D] transition-all group"
            >
              {/* Image */}
              <div className="relative h-48 bg-[#2A2D3A]">
                {service.images[0] ? (
                  <img
                    src={service.images[0]}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-[#A1A1AA]">
                    No image
                  </div>
                )}
                <div className="absolute top-3 right-3 px-3 py-1 bg-[#FF6A3D] text-white text-xs font-semibold rounded-full">
                  {service.category.name}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#FF6A3D] transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-3 line-clamp-2">
                  {service.description}
                </p>

                {/* Provider */}
                <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200 dark:border-[#2A2D3A]">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {service.provider.user.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 dark:text-white text-sm font-medium truncate">{service.provider.user.name}</p>
                    <p className="text-gray-500 dark:text-[#A1A1AA] text-xs">{service.provider.skillLevel}</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-xl font-bold text-gray-900 dark:text-white">₹{service.basePrice}</span>
                    <span className="text-xs text-gray-500 dark:text-[#A1A1AA]">onwards</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#FF6A3D] text-sm font-medium">
                    View
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </motion.div>
  );
}
