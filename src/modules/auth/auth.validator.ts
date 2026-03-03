//registration

import { z } from 'zod';

export const registerSchema = z.object({
  full_name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['USER', 'CREATOR']).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

//login
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type LoginInput = z.infer<typeof LoginSchema>;