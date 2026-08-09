import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Tag, X, Plus } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface BasicInfoStepProps {
  data: {
    title: string;
    categoryId: string;
    subCategory: string;
    description: string;
    tags: string[];
  };
  onChange: (field: string, value: any) => void;
}

const BasicInfoStep: React.FC<BasicInfoStepProps> = ({ data, onChange }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentTag, setCurrentTag] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/v1/categories');
      setCategories(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const addTag = () => {
    if (currentTag && !data.tags.includes(currentTag)) {
      onChange('tags', [...data.tags, currentTag]);
      setCurrentTag('');
    }
  };

  const removeTag = (tag: string) => {
    onChange('tags', data.tags.filter((t) => t !== tag));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Basic Information</h2>
        <p className="text-gray-500 dark:text-gray-400">Tell us about your service</p>
      </div>

      {/* Service Title */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Service Title <span className="text-[#FF6A3D]">*</span>
        </label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => onChange('title', e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
          placeholder="e.g., Professional Home Cleaning Service"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Category <span className="text-[#FF6A3D]">*</span>
        </label>
        <select
          value={data.categoryId}
          onChange={(e) => onChange('categoryId', e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Sub-category */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Sub-category (Optional)
        </label>
        <input
          type="text"
          value={data.subCategory}
          onChange={(e) => onChange('subCategory', e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
          placeholder="e.g., Deep Cleaning, Regular Maintenance"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Service Description <span className="text-[#FF6A3D]">*</span>
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
          <textarea
            rows={6}
            value={data.description}
            onChange={(e) => onChange('description', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
            placeholder="Describe your service in detail (minimum 20 characters)..."
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{data.description.length} characters</p>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Tags (Optional)
        </label>
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={currentTag}
              onChange={(e) => setCurrentTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
              placeholder="e.g., eco-friendly, deep-clean"
            />
          </div>
          <button
            type="button"
            onClick={addTag}
            className="px-6 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.tags.map((tag) => (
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
    </motion.div>
  );
};

export default BasicInfoStep;
