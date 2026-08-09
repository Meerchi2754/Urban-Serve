import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

// Create pg Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Pass pool to adapter
const adapter = new PrismaPg(pool);

// Initialize Prisma Client with adapter
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@urbanserve.com' },
    update: {},
    create: {
      email: 'admin@urbanserve.com',
      name: 'Admin User',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isActive: true,
      isVerified: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create Service Categories
  const categories = [
    { name: 'Home Cleaning', slug: 'home-cleaning', icon: '🧹' },
    { name: 'Plumbing', slug: 'plumbing', icon: '🔧' },
    { name: 'Electrical', slug: 'electrical', icon: '⚡' },
    { name: 'Carpentry', slug: 'carpentry', icon: '🪚' },
    { name: 'Painting', slug: 'painting', icon: '🎨' },
    { name: 'Pest Control', slug: 'pest-control', icon: '🐛' },
    { name: 'Appliance Repair', slug: 'appliance-repair', icon: '🔨' },
    { name: 'AC Service', slug: 'ac-service', icon: '❄️' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log('✅ Categories created');

  // Create Commission Config
  const commissionLevels = [
    { skillLevel: 'BRONZE', commissionRate: 15.0 },
    { skillLevel: 'SILVER', commissionRate: 12.0 },
    { skillLevel: 'GOLD', commissionRate: 10.0 },
    { skillLevel: 'PLATINUM', commissionRate: 8.0 },
    { skillLevel: 'DIAMOND', commissionRate: 6.0 },
  ];

  for (const config of commissionLevels) {
    await prisma.commissionConfig.upsert({
      where: { skillLevel: config.skillLevel as any },
      update: { commissionRate: config.commissionRate },
      create: config as any,
    });
  }
  console.log('✅ Commission config created');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
