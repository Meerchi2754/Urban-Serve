import prisma from '../config/prisma';

interface CreateQuestionData {
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
  question: string;
  options: Array<{
    optionId: string;
    label: string;
    description?: string | null;
    icon?: string | null;
    order: number;
  }>;
}

export const createCategoryQuestion = async (
  categoryId: number,
  data: CreateQuestionData
) => {
  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Create or update the question
  const question = await prisma.categoryQuestion.upsert({
    where: {
      categoryId_step: {
        categoryId,
        step: data.step,
      },
    },
    update: {
      type: data.type,
      question: data.question,
    },
    create: {
      categoryId,
      step: data.step,
      type: data.type,
      question: data.question,
    },
  });

  // Delete existing options
  await prisma.questionOption.deleteMany({
    where: { questionId: question.id },
  });

  // Create new options
  if (data.options && data.options.length > 0) {
    await prisma.questionOption.createMany({
      data: data.options.map((opt) => ({
        questionId: question.id,
        optionId: opt.optionId,
        label: opt.label,
        description: opt.description || null,
        icon: opt.icon || null,
        order: opt.order,
      })),
    });
  }

  // Return the question with options
  return prisma.categoryQuestion.findUnique({
    where: { id: question.id },
    include: {
      options: {
        orderBy: { order: 'asc' },
      },
    },
  });
};
