import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.strictObject({
  name: z.string().trim().min(2).max(80),
  currentPassword: z.string().min(1),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional(),
});

export type LoginDto = z.infer<typeof loginSchema>;
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
