import prisma from '../config/prisma';

export const getAllCategories = async () => {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: {
          services: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });

  return categories;
};

export const getCategoryById = async (categoryId: number) => {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      services: {
        where: {
          isApproved: true,
          isActive: true,
        },
        include: {
          provider: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  city: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  return category;
};


export const createCategory = async (data: {
  name: string;
  slug: string;
  icon?: string | null;
}) => {
  // Check for duplicate name
  const existingByName = await prisma.category.findFirst({
    where: {
      name: {
        equals: data.name,
        mode: 'insensitive',
      },
    },
  });

  if (existingByName) {
    throw new Error('Category with this name already exists');
  }

  // Check for duplicate slug
  const existingBySlug = await prisma.category.findUnique({
    where: { slug: data.slug },
  });

  if (existingBySlug) {
    throw new Error('Category with this slug already exists');
  }

  // Create the category
  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug: data.slug,
      icon: data.icon || null,
    },
  });

  return category;
};


export const getCategoryQuestions = async (categorySlug: string) => {
  // Find the category
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Get all questions for this category
  const questions = await prisma.categoryQuestion.findMany({
    where: {
      categoryId: category.id,
      isActive: true,
    },
    include: {
      options: {
        orderBy: { order: 'asc' },
      },
    },
    orderBy: { order: 'asc' },
  });

  // Transform to the expected format
  const questionsByStep: any = {
    space: null,
    requirements: null,
    history: null,
    outcome: null,
  };

  questions.forEach((q) => {
    const stepKey = q.step.toLowerCase();
    questionsByStep[stepKey] = {
      id: q.id,
      step: q.step,
      type: q.type,
      question: q.question,
      options: q.options.map((opt) => ({
        id: opt.id,
        optionId: opt.optionId,
        label: opt.label,
        description: opt.description,
        icon: opt.icon,
      })),
    };
  });

  return {
    categoryId: category.id,
    categorySlug: category.slug,
    categoryName: category.name,
    questions: questionsByStep,
  };
};


export const deleteCategory = async (categoryId: number) => {
  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      _count: {
        select: {
          services: true,
        },
      },
    },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Check if category has services
  if (category._count.services > 0) {
    throw new Error(`Cannot delete category with ${category._count.services} associated service(s)`);
  }

  // Delete category (cascade will handle related questions and options)
  await prisma.category.delete({
    where: { id: categoryId },
  });

  return { message: 'Category deleted successfully' };
};
