import { z } from 'zod';

export const coalitionSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  imageUrl: z.string().nullable().default(''),
  coverUrl: z.string().nullable().default(''),
  color: z.string().nullable().default(''),
  score: z.number(),
  userId: z.number().nullable().default(0),
});

export const coalitionSchema_ = coalitionSchema.passthrough();
