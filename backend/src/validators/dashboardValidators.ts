import { z } from 'zod';

export const scenarioIdSchema = z.enum([
  'normal',
  'fast',
  'unstable',
  'hypoglycemia',
  'low-pressure',
  'faint',
  'fall',
  'cane',
]);

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(24).regex(/^[0-9+().\s-]+$/),
});

export const locationPermissionSchema = z.object({
  enabled: z.boolean(),
});
