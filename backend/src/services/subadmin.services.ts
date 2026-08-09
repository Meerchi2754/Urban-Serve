import prisma from '../config/prisma';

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

interface AddCategoryWithQuestionsData {
  category: CategoryData;
  questions: {
    space?: QuestionData;
    requirements?: QuestionData;
    history?: QuestionData;
    outcome?: QuestionData;
  };
}

export const addCategoryWithQuestions = async (data: AddCategoryWithQuestionsData) => {
  // Check for duplicate name
  const existingByName = await prisma.category.findFirst({
    where: {
      name: {
        equals: data.category.name,
        mode: 'insensitive',
      },
    },
  });

  if (existingByName) {
    throw new Error('Category with this name already exists');
  }

  // Check for duplicate slug
  const existingBySlug = await prisma.category.findUnique({
    where: { slug: data.category.slug },
  });

  if (existingBySlug) {
    throw new Error('Category with this slug already exists');
  }

  // Use transaction to ensure data consistency
  const result = await prisma.$transaction(async (tx) => {
    // Create the category
    const category = await tx.category.create({
      data: {
        name: data.category.name,
        slug: data.category.slug,
        icon: data.category.icon || null,
      },
    });

    const createdQuestions: any[] = [];

    // Create questions for each step
    const questionSteps = ['space', 'requirements', 'history', 'outcome'] as const;
    
    for (const stepKey of questionSteps) {
      const questionData = data.questions[stepKey];
      
      if (questionData) {
        // Map step key to enum value
        const stepEnum = stepKey.toUpperCase() as 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
        
        // Create the question
        const question = await tx.categoryQuestion.create({
          data: {
            categoryId: category.id,
            step: stepEnum,
            type: questionData.type,
            question: questionData.question,
            order: 0, // Default order
          },
        });

        // Create options if provided
        if (questionData.options && questionData.options.length > 0) {
          await tx.questionOption.createMany({
            data: questionData.options.map((opt) => ({
              questionId: question.id,
              optionId: opt.optionId,
              label: opt.label,
              description: opt.description || null,
              icon: opt.icon || null,
              order: opt.order,
            })),
          });

          // Fetch the question with options
          const questionWithOptions = await tx.categoryQuestion.findUnique({
            where: { id: question.id },
            include: {
              options: {
                orderBy: { order: 'asc' },
              },
            },
          });

          createdQuestions.push(questionWithOptions);
        } else {
          createdQuestions.push(question);
        }
      }
    }

    return {
      category,
      questions: createdQuestions,
    };
  });

  return result;
};


export const addQuestionToCategory = async (
  categoryId: number,
  data: QuestionData
) => {
  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Check if question for this step already exists
  const existingQuestion = await prisma.categoryQuestion.findUnique({
    where: {
      categoryId_step: {
        categoryId,
        step: data.step,
      },
    },
  });

  if (existingQuestion) {
    throw new Error(`Question for step ${data.step} already exists for this category. Use update endpoint to modify it.`);
  }

  // Use transaction to ensure data consistency
  const result = await prisma.$transaction(async (tx) => {
    // Create the question
    const question = await tx.categoryQuestion.create({
      data: {
        categoryId,
        step: data.step,
        type: data.type,
        question: data.question,
        order: 0,
      },
    });

    // Create options if provided
    if (data.options && data.options.length > 0) {
      await tx.questionOption.createMany({
        data: data.options.map((opt) => ({
          questionId: question.id,
          optionId: opt.optionId,
          label: opt.label,
          description: opt.description || null,
          icon: opt.icon || null,
          order: opt.order,
        })),
      });

      // Fetch the question with options
      const questionWithOptions = await tx.categoryQuestion.findUnique({
        where: { id: question.id },
        include: {
          options: {
            orderBy: { order: 'asc' },
          },
        },
      });

      return questionWithOptions;
    }

    return question;
  });

  return result;
};


export const updateCategoryQuestion = async (
  categoryId: number,
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME',
  data: {
    type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
    question: string;
    options?: QuestionOption[];
  }
) => {
  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Check if question exists
  const existingQuestion = await prisma.categoryQuestion.findUnique({
    where: {
      categoryId_step: {
        categoryId,
        step,
      },
    },
  });

  if (!existingQuestion) {
    throw new Error(`Question for step ${step} not found for this category`);
  }

  // Use transaction to ensure data consistency
  const result = await prisma.$transaction(async (tx) => {
    // Update the question
    const question = await tx.categoryQuestion.update({
      where: { id: existingQuestion.id },
      data: {
        type: data.type,
        question: data.question,
      },
    });

    // Delete existing options
    await tx.questionOption.deleteMany({
      where: { questionId: question.id },
    });

    // Create new options if provided
    if (data.options && data.options.length > 0) {
      await tx.questionOption.createMany({
        data: data.options.map((opt) => ({
          questionId: question.id,
          optionId: opt.optionId,
          label: opt.label,
          description: opt.description || null,
          icon: opt.icon || null,
          order: opt.order,
        })),
      });

      // Fetch the question with options
      const questionWithOptions = await tx.categoryQuestion.findUnique({
        where: { id: question.id },
        include: {
          options: {
            orderBy: { order: 'asc' },
          },
        },
      });

      return questionWithOptions;
    }

    return question;
  });

  return result;
};

export const deleteCategoryQuestion = async (
  categoryId: number,
  step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME'
) => {
  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Check if question exists
  const existingQuestion = await prisma.categoryQuestion.findUnique({
    where: {
      categoryId_step: {
        categoryId,
        step,
      },
    },
  });

  if (!existingQuestion) {
    throw new Error(`Question for step ${step} not found for this category`);
  }

  // Delete the question (options will be cascade deleted)
  await prisma.categoryQuestion.delete({
    where: { id: existingQuestion.id },
  });
};
