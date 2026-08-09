import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DIRECT_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Define enums locally since they're not exported from generated client
enum QuestionStep {
  SPACE = 'SPACE',
  REQUIREMENTS = 'REQUIREMENTS',
  HISTORY = 'HISTORY',
  OUTCOME = 'OUTCOME',
}

enum QuestionType {
  SINGLE_CHOICE = 'SINGLE_CHOICE',
  MULTI_CHOICE = 'MULTI_CHOICE',
  TEXT = 'TEXT',
}

interface QuestionData {
  step: QuestionStep;
  type: QuestionType;
  question: string;
  options?: Array<{
    optionId: string;
    label: string;
    description?: string;
    icon?: string;
    order: number;
  }>;
}

const categoryQuestionsData: Record<string, QuestionData[]> = {
  'home-cleaning': [
    {
      step: QuestionStep.SPACE,
      type: QuestionType.SINGLE_CHOICE,
      question: 'What is the size of the area to be cleaned?',
      options: [
        { optionId: 'small', label: 'Small', description: 'Up to 500 sq ft', icon: 'Home', order: 0 },
        { optionId: 'medium', label: 'Medium', description: '500 - 1000 sq ft', icon: 'Building', order: 1 },
        { optionId: 'large', label: 'Large', description: '1000 - 2000 sq ft', icon: 'Building2', order: 2 },
        { optionId: 'extra-large', label: 'Extra Large', description: 'Over 2000 sq ft', icon: 'Warehouse', order: 3 },
      ],
    },
    {
      step: QuestionStep.REQUIREMENTS,
      type: QuestionType.MULTI_CHOICE,
      question: 'Any specific requirements or conditions?',
      options: [
        { optionId: 'pet-hair', label: 'Pet Hair', description: 'Pets in the house', order: 0 },
        { optionId: 'heavy-stains', label: 'Heavy Stains', description: 'Stubborn stains present', order: 1 },
        { optionId: 'high-dust', label: 'High Dust', description: 'Dusty environment', order: 2 },
        { optionId: 'delicate-materials', label: 'Delicate Materials', description: 'Special care needed', order: 3 },
        { optionId: 'outdoor-area', label: 'Outdoor Area', description: 'Balcony, terrace, garden', order: 4 },
        { optionId: 'mold-mildew', label: 'Mold/Mildew', description: 'Moisture issues', order: 5 },
      ],
    },
    {
      step: QuestionStep.HISTORY,
      type: QuestionType.SINGLE_CHOICE,
      question: 'When was the last professional cleaning?',
      options: [
        { optionId: 'never', label: 'Never', description: 'First time professional cleaning', order: 0 },
        { optionId: 'recent', label: 'Within last month', description: 'Regular maintenance', order: 1 },
        { optionId: 'few-months', label: '1-3 months ago', description: 'Periodic cleaning', order: 2 },
        { optionId: 'long-time', label: 'More than 3 months', description: 'Deep cleaning needed', order: 3 },
      ],
    },
    {
      step: QuestionStep.OUTCOME,
      type: QuestionType.SINGLE_CHOICE,
      question: 'What level of service do you need?',
      options: [
        { optionId: 'quick-refresh', label: 'Quick Refresh', description: 'Light cleaning and tidying up', order: 0 },
        { optionId: 'standard-clean', label: 'Standard Clean', description: 'Thorough cleaning of all areas', order: 1 },
        { optionId: 'deep-hygiene', label: 'Deep Hygiene', description: 'Intensive deep cleaning and sanitization', order: 2 },
      ],
    },
  ],
  'ac-service': [
    {
      step: QuestionStep.SPACE,
      type: QuestionType.SINGLE_CHOICE,
      question: 'How many AC units need servicing?',
      options: [
        { optionId: '1-unit', label: '1 Unit', description: 'Single AC', icon: 'Wind', order: 0 },
        { optionId: '2-units', label: '2 Units', description: 'Two ACs', icon: 'Wind', order: 1 },
        { optionId: '3-units', label: '3 Units', description: 'Three ACs', icon: 'Wind', order: 2 },
        { optionId: '4-plus', label: '4+ Units', description: 'Four or more ACs', icon: 'Wind', order: 3 },
      ],
    },
    {
      step: QuestionStep.REQUIREMENTS,
      type: QuestionType.MULTI_CHOICE,
      question: 'What issues are you experiencing?',
      options: [
        { optionId: 'not-cooling', label: 'Not Cooling', description: 'AC not cooling properly', order: 0 },
        { optionId: 'water-leakage', label: 'Water Leakage', description: 'Water dripping from unit', order: 1 },
        { optionId: 'strange-noise', label: 'Strange Noise', description: 'Unusual sounds', order: 2 },
        { optionId: 'bad-smell', label: 'Bad Smell', description: 'Unpleasant odor', order: 3 },
        { optionId: 'high-power', label: 'High Power Consumption', description: 'Increased electricity bill', order: 4 },
        { optionId: 'remote-issue', label: 'Remote Not Working', description: 'Remote control problems', order: 5 },
      ],
    },
    {
      step: QuestionStep.HISTORY,
      type: QuestionType.SINGLE_CHOICE,
      question: 'When was the last AC service?',
      options: [
        { optionId: 'never', label: 'Never Serviced', description: 'First time service', order: 0 },
        { optionId: 'recent', label: 'Within 3 months', description: 'Recent service', order: 1 },
        { optionId: 'few-months', label: '3-6 months ago', description: 'Regular maintenance', order: 2 },
        { optionId: 'long-time', label: 'More than 6 months', description: 'Overdue service', order: 3 },
      ],
    },
    {
      step: QuestionStep.OUTCOME,
      type: QuestionType.SINGLE_CHOICE,
      question: 'What type of service do you need?',
      options: [
        { optionId: 'basic-service', label: 'Basic Service', description: 'Filter cleaning and gas check', order: 0 },
        { optionId: 'deep-service', label: 'Deep Service', description: 'Complete cleaning and maintenance', order: 1 },
        { optionId: 'repair', label: 'Repair', description: 'Fix specific issues', order: 2 },
      ],
    },
  ],
  'plumbing': [
    {
      step: QuestionStep.SPACE,
      type: QuestionType.SINGLE_CHOICE,
      question: 'Where is the plumbing issue located?',
      options: [
        { optionId: 'bathroom', label: 'Bathroom', description: 'Toilet, sink, shower', icon: 'Droplet', order: 0 },
        { optionId: 'kitchen', label: 'Kitchen', description: 'Sink, dishwasher', icon: 'Droplet', order: 1 },
        { optionId: 'multiple', label: 'Multiple Areas', description: 'Multiple locations', icon: 'Droplet', order: 2 },
        { optionId: 'outdoor', label: 'Outdoor', description: 'Garden, external pipes', icon: 'Droplet', order: 3 },
      ],
    },
    {
      step: QuestionStep.REQUIREMENTS,
      type: QuestionType.MULTI_CHOICE,
      question: 'What plumbing issues do you have?',
      options: [
        { optionId: 'leakage', label: 'Leakage', description: 'Water leaking from pipes', order: 0 },
        { optionId: 'blockage', label: 'Blockage', description: 'Clogged drain or toilet', order: 1 },
        { optionId: 'low-pressure', label: 'Low Pressure', description: 'Weak water flow', order: 2 },
        { optionId: 'no-water', label: 'No Water', description: 'Complete water stoppage', order: 3 },
        { optionId: 'installation', label: 'Installation', description: 'New fixture installation', order: 4 },
        { optionId: 'repair', label: 'Repair', description: 'Fix broken fixtures', order: 5 },
      ],
    },
    {
      step: QuestionStep.HISTORY,
      type: QuestionType.SINGLE_CHOICE,
      question: 'How urgent is this issue?',
      options: [
        { optionId: 'emergency', label: 'Emergency', description: 'Immediate attention needed', order: 0 },
        { optionId: 'urgent', label: 'Urgent', description: 'Within 24 hours', order: 1 },
        { optionId: 'soon', label: 'Soon', description: 'Within a few days', order: 2 },
        { optionId: 'planned', label: 'Planned', description: 'Scheduled maintenance', order: 3 },
      ],
    },
    {
      step: QuestionStep.OUTCOME,
      type: QuestionType.SINGLE_CHOICE,
      question: 'What type of service do you need?',
      options: [
        { optionId: 'quick-fix', label: 'Quick Fix', description: 'Minor repair or adjustment', order: 0 },
        { optionId: 'standard-repair', label: 'Standard Repair', description: 'Replace parts or fixtures', order: 1 },
        { optionId: 'major-work', label: 'Major Work', description: 'Extensive plumbing work', order: 2 },
      ],
    },
  ],
};

async function seedCategoryQuestions() {
  console.log('🌱 Starting to seed category questions...');

  try {
    for (const [categorySlug, questions] of Object.entries(categoryQuestionsData)) {
      console.log(`\n📦 Processing category: ${categorySlug}`);

      // Find the category
      const category = await prisma.category.findUnique({
        where: { slug: categorySlug },
      });

      if (!category) {
        console.log(`⚠️  Category '${categorySlug}' not found, skipping...`);
        continue;
      }

      // Process each question
      for (const questionData of questions) {
        console.log(`  ➕ Adding ${questionData.step} question...`);

        // Create or update the question
        const question = await prisma.categoryQuestion.upsert({
          where: {
            categoryId_step: {
              categoryId: category.id,
              step: questionData.step,
            },
          },
          update: {
            type: questionData.type,
            question: questionData.question,
          },
          create: {
            categoryId: category.id,
            step: questionData.step,
            type: questionData.type,
            question: questionData.question,
          },
        });

        // Delete existing options
        await prisma.questionOption.deleteMany({
          where: { questionId: question.id },
        });

        // Create new options
        if (questionData.options) {
          for (const option of questionData.options) {
            await prisma.questionOption.create({
              data: {
                questionId: question.id,
                optionId: option.optionId,
                label: option.label,
                description: option.description || null,
                icon: option.icon || null,
                order: option.order,
              },
            });
          }
          console.log(`    ✅ Added ${questionData.options.length} options`);
        }
      }
    }

    console.log('\n✨ Category questions seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding category questions:', error);
    throw error;
  }
}

// Run the seed function
seedCategoryQuestions()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
