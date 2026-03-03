import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
  location: z.string().min(2),
  event_date: z.string().datetime(), 
  price: z.number().min(0),
  capacity: z.number().int().positive(),
  reminder_enabled: z.boolean().optional().default(false),
});


export const updateEventSchema = createEventSchema.partial();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
