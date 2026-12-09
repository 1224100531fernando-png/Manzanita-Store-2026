import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.email(),
  name: z.string().min(2).max(80),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  role: z.enum(['ADMIN', 'USER']).default('USER'),
});

export const updateUserSchema = createUserSchema.partial();

export const idSchema = z.coerce.number().int().positive();

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;

export const listUsersSchema = z.object({
  role: z.enum(['ADMIN', 'USER']).optional(),
  page: z.coerce.number().int().positive().default(1),
  search: z.string().trim().max(100).optional(),
});

export type ListUsersDto = z.infer<typeof listUsersSchema>;
