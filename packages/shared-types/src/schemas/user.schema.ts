import { z } from 'zod';

export const updateProfileSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters').optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .optional()
      .or(z.literal('')),
    confirmPassword: z.string().optional().or(z.literal('')),
    monthlyIncome: z.number().positive().optional(),
    savingsGoal: z.number().min(0).optional(),
    workDaysPerMonth: z.number().min(1).max(31).optional(),
    hoursPerDay: z.number().min(1).max(24).optional(),
    hourlyRate: z.number().positive().optional(),
  })
  .refine(
    (data) => {
      if (data.password && data.password !== '') {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }
  );

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
