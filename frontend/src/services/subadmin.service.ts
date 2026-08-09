import api from '../config/api';

interface QuestionOption {
  optionId: string;
  label: string;
  description?: string | null;
  icon?: string | null;
  order: number;
}

interface QuestionData {
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
  question: string;
  options?: QuestionOption[];
}

interface CategoryData {
  name: string;
  slug: string;
  icon?: string | null;
}

interface AddCategoryWithQuestionsPayload {
  category: CategoryData;
  questions: {
    space?: QuestionData;
    requirements?: QuestionData;
    history?: QuestionData;
    outcome?: QuestionData;
  };
}

interface AddQuestionPayload {
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
  question: string;
  options?: QuestionOption[];
}

interface UpdateQuestionPayload {
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
  question: string;
  options?: QuestionOption[];
}

/**
 * Add a new category with questions in a single request
 */
export const addCategoryWithQuestions = async (data: AddCategoryWithQuestionsPayload) => {
  const response = await api.post('/subadmin/categories/with-questions', data);
  return response.data;
};

/**
 * Add a single question to an existing category
 */
export const addQuestionToCategory = async (
  categoryId: number,
  data: AddQuestionPayload
) => {
  const response = await api.post(`/subadmin/categories/${categoryId}/questions`, data);
  return response.data;
};

/**
 * Update a question for a specific category and step
 */
export const updateCategoryQuestion = async (
  categoryId: number,
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME',
  data: UpdateQuestionPayload
) => {
  const response = await api.put(
    `/subadmin/categories/${categoryId}/questions/${step.toLowerCase()}`,
    data
  );
  return response.data;
};

/**
 * Delete a question for a specific category and step
 */
export const deleteCategoryQuestion = async (
  categoryId: number,
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME'
) => {
  const response = await api.delete(
    `/subadmin/categories/${categoryId}/questions/${step.toLowerCase()}`
  );
  return response.data;
};

/**
 * Get all questions for a specific category
 */
export const getCategoryQuestions = async (categoryId: number) => {
  const response = await api.get(`/categories/${categoryId}/questions`);
  return response.data;
};

export default {
  addCategoryWithQuestions,
  addQuestionToCategory,
  updateCategoryQuestion,
  deleteCategoryQuestion,
  getCategoryQuestions,
};
