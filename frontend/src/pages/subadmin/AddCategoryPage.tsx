import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../config/api';
import * as subadminService from '../../services/subadmin.service';
import toast from 'react-hot-toast';
import { Plus, Package, Trash2, ChevronDown, ChevronUp, X, AlertTriangle } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  createdAt: string;
  _count?: {
    services: number;
  };
}

interface QuestionOption {
  optionId: string;
  label: string;
  description?: string;
  icon?: string;
  order: number;
}

interface Question {
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
  question: string;
  options: QuestionOption[];
}

const AddCategoryPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: number; name: string } | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '',
  });

  const [questions, setQuestions] = useState<Question[]>([
    {
      step: 'SPACE',
      type: 'SINGLE_CHOICE',
      question: '',
      options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
    },
    {
      step: 'REQUIREMENTS',
      type: 'MULTI_CHOICE',
      question: '',
      options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
    },
    {
      step: 'HISTORY',
      type: 'SINGLE_CHOICE',
      question: '',
      options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
    },
    {
      step: 'OUTCOME',
      type: 'SINGLE_CHOICE',
      question: '',
      options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
    },
  ]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get('/categories');
      setCategories(response.data.data || []);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      toast.error(error.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-generate slug from name
    if (name === 'name') {
      const autoSlug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setFormData((prev) => ({
        ...prev,
        slug: autoSlug,
      }));
    }
  };

  const handleQuestionChange = (stepIndex: number, field: string, value: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[stepIndex] = { ...updated[stepIndex], [field]: value };
      return updated;
    });
  };

  const handleOptionChange = (
    stepIndex: number,
    optionIndex: number,
    field: string,
    value: string
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const options = [...updated[stepIndex].options];
      options[optionIndex] = { ...options[optionIndex], [field]: value };
      
      // Auto-generate optionId from label
      if (field === 'label' && value) {
        options[optionIndex].optionId = value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-');
      }
      
      updated[stepIndex] = { ...updated[stepIndex], options };
      return updated;
    });
  };

  const addOption = (stepIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const currentOptions = updated[stepIndex].options;
      updated[stepIndex] = {
        ...updated[stepIndex],
        options: [
          ...currentOptions,
          {
            optionId: '',
            label: '',
            description: '',
            icon: '',
            order: currentOptions.length,
          },
        ],
      };
      return updated;
    });
  };

  const removeOption = (stepIndex: number, optionIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const options = updated[stepIndex].options.filter((_, i) => i !== optionIndex);
      // Reorder remaining options
      options.forEach((opt, i) => {
        opt.order = i;
      });
      updated[stepIndex] = { ...updated[stepIndex], options };
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error('Category name is required');
      return;
    }

    if (!formData.slug.trim()) {
      toast.error('Category slug is required');
      return;
    }

    // Validate slug format
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(formData.slug)) {
      toast.error('Slug must be lowercase, alphanumeric, and can contain hyphens');
      return;
    }

    // Validate questions if provided
    if (showQuestions) {
      for (const q of questions) {
        if (!q.question.trim()) {
          toast.error(`Question for ${q.step} step is required`);
          return;
        }
        if (q.type !== 'TEXT' && q.options.length === 0) {
          toast.error(`At least one option is required for ${q.step} step`);
          return;
        }
        for (const opt of q.options) {
          if (!opt.label.trim()) {
            toast.error(`All options must have a label in ${q.step} step`);
            return;
          }
        }
      }
    }

    setSubmitting(true);

    try {
      if (showQuestions) {
        // Use the new combined endpoint for category with questions
        const questionsPayload = questions.reduce((acc, q) => {
          if (q.question.trim()) {
            const stepKey = q.step.toLowerCase() as 'space' | 'requirements' | 'history' | 'outcome';
            acc[stepKey] = {
              step: q.step,
              type: q.type,
              question: q.question.trim(),
              options: q.options
                .filter((opt) => opt.label.trim())
                .map((opt) => ({
                  optionId: opt.optionId || opt.label.toLowerCase().replace(/\s+/g, '-'),
                  label: opt.label.trim(),
                  description: opt.description?.trim() || null,
                  icon: opt.icon?.trim() || null,
                  order: opt.order,
                })),
            };
          }
          return acc;
        }, {} as Record<string, any>);

        await subadminService.addCategoryWithQuestions({
          category: {
            name: formData.name.trim(),
            slug: formData.slug.trim().toLowerCase(),
            icon: formData.icon.trim() || null,
          },
          questions: questionsPayload,
        });

        toast.success('Category created successfully with questions');
      } else {
        // Create category only
        await api.post('/categories', {
          name: formData.name.trim(),
          slug: formData.slug.trim().toLowerCase(),
          icon: formData.icon.trim() || undefined,
        });

        toast.success('Category created successfully');
      }
      
      // Reset form
      setFormData({
        name: '',
        slug: '',
        icon: '',
      });
      setShowForm(false);
      setShowQuestions(false);
      
      // Reset questions
      setQuestions([
        {
          step: 'SPACE',
          type: 'SINGLE_CHOICE',
          question: '',
          options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
        },
        {
          step: 'REQUIREMENTS',
          type: 'MULTI_CHOICE',
          question: '',
          options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
        },
        {
          step: 'HISTORY',
          type: 'SINGLE_CHOICE',
          question: '',
          options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
        },
        {
          step: 'OUTCOME',
          type: 'SINGLE_CHOICE',
          question: '',
          options: [{ optionId: '', label: '', description: '', icon: '', order: 0 }],
        },
      ]);
      
      // Refresh categories
      fetchCategories();
    } catch (error: any) {
      console.error('Error creating category:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create category';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteModal = (categoryId: number, categoryName: string) => {
    setCategoryToDelete({ id: categoryId, name: categoryName });
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deletingId) return; // Prevent closing during deletion
    setShowDeleteModal(false);
    setCategoryToDelete(null);
  };

  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;

    setDeletingId(categoryToDelete.id);

    try {
      await api.delete(`/categories/${categoryToDelete.id}`);
      toast.success('Category deleted successfully');
      setShowDeleteModal(false);
      setCategoryToDelete(null);
      fetchCategories();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete category';
      toast.error(errorMessage);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6A3D]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && categoryToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={closeDeleteModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#1E1F26] rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-200 dark:border-[#2A2D3A]"
            >
              {/* Icon */}
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 dark:bg-red-900/20 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-500" />
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
                Delete Category
              </h3>

              {/* Message */}
              <p className="text-gray-600 dark:text-gray-400 text-center mb-2">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-gray-900 dark:text-white">
                  "{categoryToDelete.name}"
                </span>
                ?
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
                This action cannot be undone. The category can only be deleted if it has no associated services.
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={closeDeleteModal}
                  disabled={!!deletingId}
                  className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-[#2A2D3A] hover:bg-gray-300 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteCategory}
                  disabled={!!deletingId}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {deletingId ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Category Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View existing categories and add new ones
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF5528] text-white font-semibold rounded-lg transition-colors duration-200"
          >
           {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            {showForm ? 'Cancel' : 'Add Category'}
          </button>
        </div>

        {/* Add Category Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A] overflow-hidden"
          >
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Add New Category
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Home Cleaning"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Slug <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={handleInputChange}
                      placeholder="e.g., home-cleaning"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                      required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Auto-generated from name. Use lowercase, hyphens only.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Icon (Optional)
                  </label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                    placeholder="e.g., 🏠 or emoji/icon identifier"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    You can use emoji or icon URL
                  </p>
                </div>

                {/* Add Questions Toggle */}
                <div className="border-t border-gray-200 dark:border-[#2A2D3A] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowQuestions(!showQuestions)}
                    className="flex items-center gap-2 text-[#FF6A3D] hover:text-[#FF5528] font-medium transition-colors"
                  >
                    {showQuestions ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    {showQuestions ? 'Hide Questions' : 'Add Category Questions (Optional)'}
                  </button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Add custom questions for the Smart Service Brief flow
                  </p>
                </div>

                {/* Questions Section */}
                <AnimatePresence>
                  {showQuestions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-6 border-t border-gray-200 dark:border-[#2A2D3A] pt-4"
                    >
                      {questions.map((q, stepIndex) => (
                        <div
                          key={q.step}
                          className="p-4 bg-gray-50 dark:bg-[#151821] rounded-lg border border-gray-200 dark:border-[#2A2D3A]"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              Step {stepIndex + 1}: {q.step}
                            </h3>
                            <select
                              value={q.type}
                              onChange={(e) =>
                                handleQuestionChange(
                                  stepIndex,
                                  'type',
                                  e.target.value
                                )
                              }
                              className="px-3 py-1 text-sm border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                            >
                              <option value="SINGLE_CHOICE">Single Choice</option>
                              <option value="MULTI_CHOICE">Multi Choice</option>
                              <option value="TEXT">Text Input</option>
                            </select>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Question Text
                              </label>
                              <input
                                type="text"
                                value={q.question}
                                onChange={(e) =>
                                  handleQuestionChange(
                                    stepIndex,
                                    'question',
                                    e.target.value
                                  )
                                }
                                placeholder={`Enter question for ${q.step} step`}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                              />
                            </div>

                            {q.type !== 'TEXT' && (
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Options
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => addOption(stepIndex)}
                                    className="flex items-center gap-1 text-sm text-[#FF6A3D] hover:text-[#FF5528] transition-colors"
                                  >
                                    <Plus className="w-4 h-4" />
                                    Add Option
                                  </button>
                                </div>

                                <div className="space-y-2">
                                  {q.options.map((opt, optIndex) => (
                                    <div
                                      key={optIndex}
                                      className="flex gap-2 items-start p-3 bg-white dark:bg-[#0F1014] rounded-lg border border-gray-200 dark:border-[#2A2D3A]"
                                    >
                                      <div className="flex-1 space-y-2">
                                        <input
                                          type="text"
                                          value={opt.label}
                                          onChange={(e) =>
                                            handleOptionChange(
                                              stepIndex,
                                              optIndex,
                                              'label',
                                              e.target.value
                                            )
                                          }
                                          placeholder="Option label"
                                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                                        />
                                        <input
                                          type="text"
                                          value={opt.description || ''}
                                          onChange={(e) =>
                                            handleOptionChange(
                                              stepIndex,
                                              optIndex,
                                              'description',
                                              e.target.value
                                            )
                                          }
                                          placeholder="Description (optional)"
                                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                          <input
                                            type="text"
                                            value={opt.icon || ''}
                                            onChange={(e) =>
                                              handleOptionChange(
                                                stepIndex,
                                                optIndex,
                                                'icon',
                                                e.target.value
                                              )
                                            }
                                            placeholder="Icon (optional)"
                                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                                          />
                                          <input
                                            type="text"
                                            value={opt.optionId}
                                            onChange={(e) =>
                                              handleOptionChange(
                                                stepIndex,
                                                optIndex,
                                                'optionId',
                                                e.target.value
                                              )
                                            }
                                            placeholder="Option ID (auto-generated)"
                                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                                          />
                                        </div>
                                      </div>
                                      {q.options.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            removeOption(stepIndex, optIndex)
                                          }
                                          className="flex-shrink-0 p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-[#FF6A3D] hover:bg-[#FF5528] disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors duration-200"
                  >
                    {submitting ? 'Creating...' : 'Create Category'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setFormData({ name: '', slug: '', icon: '' });
                    }}
                    className="px-6 py-2 bg-gray-200 dark:bg-[#2A2D3A] hover:bg-gray-300 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* Categories List */}
        <div className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A]">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Existing Categories ({categories.length})
            </h2>
            
            {categories.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No categories found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((category) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-gray-50 dark:bg-[#151821] rounded-lg border border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D] dark:hover:border-[#FF6A3D] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 w-12 h-12 bg-[#FF6A3D]/10 rounded-lg flex items-center justify-center text-2xl">
                          {category.icon || '📦'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                            {category.name}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            /{category.slug}
                          </p>
                          {category._count && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {category._count.services} service{category._count.services !== 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => openDeleteModal(category.id, category.name)}
                        disabled={!!deletingId}
                        className="flex-shrink-0 p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete category"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AddCategoryPage;
