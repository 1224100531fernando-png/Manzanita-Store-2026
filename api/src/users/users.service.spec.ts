import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { UsersService } from './users.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

describe('UsersService', () => {
  let service: UsersService;

  const usuario = {
    id: 1,
    name: 'Cliente Manzanita',
    email: 'cliente@demo.com',
    role: 'USER' as const,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const prisma = {
    user: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.resetAllMocks();

    service = new UsersService(
      prisma as unknown as PrismaService,
    );
  });

  it('01 - Debe listar los usuarios', async () => {
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([usuario]);

    const result = await service.findAll({ page: 1 });

    expect(result.users).toEqual([usuario]);
    expect(result.total).toBe(1);
  });

  it('02 - Debe buscar un usuario por ID', async () => {
    prisma.user.findUnique.mockResolvedValue(usuario);

    const result = await service.findOne(1);

    expect(result).toEqual(usuario);
  });

  it('03 - Debe rechazar un usuario inexistente', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99))
      .rejects.toThrow(NotFoundException);
  });

  it('04 - Debe registrar un usuario nuevo', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue(usuario);

    const result = await service.create({
      name: usuario.name,
      email: usuario.email,
      password: 'Prueba123!',
      role: 'USER',
    });

    expect(result).toEqual(usuario);
    expect(prisma.user.create).toHaveBeenCalledTimes(1);
    expect(result).not.toHaveProperty('password');
  });

  it('05 - Debe rechazar un correo duplicado', async () => {
    prisma.user.findUnique.mockResolvedValue(usuario);

    await expect(service.create({
      name: usuario.name,
      email: usuario.email,
      password: 'Prueba123!',
      role: 'USER',
    })).rejects.toThrow(ConflictException);

    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('06 - Debe proteger la contrasena con bcrypt', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue(usuario);

    await service.create({
      name: usuario.name,
      email: usuario.email,
      password: 'Prueba123!',
      role: 'USER',
    });

    const datos = prisma.user.create.mock.calls[0][0];

    expect(datos.data.password).not.toBe('Prueba123!');

    expect(
      await bcrypt.compare('Prueba123!', datos.data.password),
    ).toBe(true);

    expect(datos.select).not.toHaveProperty('password');
  });

  it('07 - Debe actualizar los datos del usuario', async () => {
    const actualizado = {
      ...usuario,
      name: 'Cliente Actualizado',
    };

    prisma.user.findUnique.mockResolvedValue(usuario);
    prisma.user.update.mockResolvedValue(actualizado);

    const result = await service.update(1, {
      name: 'Cliente Actualizado',
    });

    expect(result.name).toBe('Cliente Actualizado');

    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: { name: 'Cliente Actualizado' },
      }),
    );
  });

  it('08 - Debe desactivar sin eliminar al usuario', async () => {
    prisma.user.findUnique.mockResolvedValue(usuario);

    prisma.user.update.mockResolvedValue({
      ...usuario,
      active: false,
    });

    const result = await service.remove(1);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { active: false },
    });

    expect(prisma.user.delete).not.toHaveBeenCalled();

    expect(result.message).toBe('Usuario 1 desactivado');
  });

  it('09 - Debe reactivar al usuario', async () => {
    prisma.user.findUnique.mockResolvedValue({
      ...usuario,
      active: false,
    });

    prisma.user.update.mockResolvedValue(usuario);

    const result = await service.activate(1);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { active: true },
    });

    expect(result.message).toBe('Usuario 1 activado');
  });

  it('10 - Debe aplicar la paginacion', async () => {
    prisma.user.count.mockResolvedValue(8);
    prisma.user.findMany.mockResolvedValue([usuario]);

    const result = await service.findAll({ page: 2 });

    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(5);
    expect(result.totalPages).toBe(2);
    expect(result.total).toBe(8);

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
      }),
    );
  });

  it('11 - Debe filtrar por rol', async () => {
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([usuario]);

    await service.findAll({
      page: 1,
      role: 'USER',
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { role: 'USER' },
      }),
    );
  });

  it('12 - Debe buscar por nombre o correo', async () => {
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([usuario]);

    await service.findAll({
      page: 1,
      search: 'Manzanita',
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            {
              name: {
                contains: 'Manzanita',
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: 'Manzanita',
                mode: 'insensitive',
              },
            },
          ],
        },
      }),
    );
  });
});
