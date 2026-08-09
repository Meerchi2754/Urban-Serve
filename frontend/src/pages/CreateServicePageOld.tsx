import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, X, Upload, IndianRupee, Clock, Tag } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppSelector } from '../store/hooks';

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function CreateServicePage() {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    basePrice: '',
    pricingNote: '',
    minBookingHours: '24',
    images: [] as string[],
    tags: [] as string[],
  });
  const [currentTag, setCurrentTag] = useState('');
  const [currentImage, setCurrentImage] = useState('');

  useEffect(() => {
    if (user?.role !== 'PROVIDER') {
      toast.error('Only providers can create services');
      navigate('/');
      return;
    }
    fetchCategories();
  }, [user, navigate]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/v1/categories');
      setCategories(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const addTag = () => {
    if (currentTag && !formData.tags.includes(currentTag)) {
      setFormData({ ...formData, tags: [...formData.tags, currentTag] });
      setCurrentTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
  };

  const addImage = () => {
    if (currentImage && !formData.images.includes(currentImage)) {
      setFormData({ ...formData, images: [...formData.images, currentImage] });
      setCurrentImage('');
    }
  };

  const removeImage = (image: string) => {
    setFormData({ ...formData, images: formData.images.filter((img) => img !== image) });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      toast.error('Please enter a service title');
      return;
    }
    if (!formData.description.trim() || formData.description.length < 20) {
      toast.error('Description must be at least 20 characters');
      return;
    }
    if (!formData.categoryId) {
      toast.error('Please select a category');
      return;
    }
    if (!formData.basePrice || parseFloat(formData.basePrice) <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const serviceData = {
        title: formData.title,
        description: formData.description,
        categoryId: parseInt(formData.categoryId),
        basePrice: parseFloat(formData.basePrice),
        pricingNote: formData.pricingNote || undefined,
        minBookingHours: parseInt(formData.minBookingHours),
        images: formData.images.length > 0 ? formData.images : undefined,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
      };

      await axios.post('http://localhost:5000/api/v1/services', serviceData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success('Service created successfully! Awaiting approval.');
      navigate('/provider/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-2">Create New Service</h1>
          <p className="text-gray-500 dark:text-[#A1A1AA]">Fill in the details to list your service</p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8 space-y-6"
        >
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Service Title <span className="text-[#FF6A3D]">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
              placeholder="e.g., Professional Home Cleaning Service"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Description <span className="text-[#FF6A3D]">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              placeholder="Describe your service in detail (minimum 20 characters)..."
            />
            <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-1">{formData.description.length} characters</p>
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
                Category <span className="text-[#FF6A3D]">*</span>
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D] transition-colors"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
                Base Price (₹) <span className="text-[#FF6A3D]">*</span>
              </label>
              <div className="relative">
                <IndianRupee  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="1500"
                />
              </div>
            </div>
          </div>

          {/* Pricing Note */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Pricing Note (Optional)
            </label>
            <input
              type="text"
              value={formData.pricingNote}
              onChange={(e) => setFormData({ ...formData, pricingNote: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
              placeholder="e.g., Price varies based on home size"
            />
          </div>

          {/* Min Booking Hours */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Minimum Booking Hours (Advance Notice)
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
              <input
                type="number"
                min="1"
                value={formData.minBookingHours}
                onChange={(e) => setFormData({ ...formData, minBookingHours: e.target.value })}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                placeholder="24"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-1">Hours of advance notice required for booking</p>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Tags (Optional)
            </label>
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type="text"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="e.g., eco-friendly, deep-clean"
                />
              </div>
              <button
                type="button"
                onClick={addTag}
                className="px-6 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-[#F5F5F7] rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-[#FF6A3D]/20 text-[#FF6A3D] rounded-full text-sm flex items-center gap-2"
                >
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-gray-900 dark:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
              Image URLs (Optional)
            </label>
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type="url"
                  value={currentImage}
                  onChange={(e) => setCurrentImage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <button
                type="button"
                onClick={addImage}
                className="px-6 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-[#F5F5F7] rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {formData.images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`Service ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
            <button
              type="button"
              onClick={() => navigate('/provider/dashboard')}
              className="flex-1 px-6 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-[#F5F5F7] font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Create Service
                </>
              )}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
