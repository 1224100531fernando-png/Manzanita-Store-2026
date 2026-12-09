import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      name: 'Administrador',
      password: await bcrypt.hash('Admin123!', 10),
      role: 'ADMIN',
    },
  });

  console.log('Usuario admin listo: admin@demo.com / Admin123!');
}

main().finally(() => prisma.$disconnect());
