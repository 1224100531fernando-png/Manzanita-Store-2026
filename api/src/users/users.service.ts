import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateUserDto, UpdateUserDto, ListUsersDto } from './user.schemas.js';

const publicFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  active: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListUsersDto) {
    const pageSize = 5;
    const search = query.search;

    const where = {
      ...(query.role ? { role: query.role } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const total = await this.prisma.user.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(query.page, totalPages);

    const users = await this.prisma.user.findMany({
      where,
      select: publicFields,
      orderBy: { id: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      users,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicFields,
    });

    if (!user) {
      throw new NotFoundException(`Usuario ${id} no existe`);
    }

    return user;
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async create(dto: CreateUserDto) {
    const exists = await this.findByEmail(dto.email);

    if (exists) {
      throw new ConflictException('El correo ya está registrado');
    }

    const password = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: { ...dto, password },
      select: publicFields,
    });
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);

    if (dto.email) {
      const other = await this.findByEmail(dto.email);

      if (other && other.id !== id) {
        throw new ConflictException('El correo ya está registrado');
      }
    }

    const data = { ...dto };

    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: publicFields,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.user.update({
      where: { id },
      data: { active: false },
    });

    return { message: `Usuario ${id} desactivado` };
  }

  async activate(id: number) {
    await this.findOne(id);

    await this.prisma.user.update({
      where: { id },
      data: { active: true },
    });

    return { message: `Usuario ${id} activado` };
  }
}



