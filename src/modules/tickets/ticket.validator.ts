import { z } from "zod";


   //BUY TICKET
export const buyTicketSchema = z.object({
  eventId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export type BuyTicketInput = z.infer<typeof buyTicketSchema>;



  // UPDATE TICKET
export const updateTicketSchema = z.object({
  quantity: z.number().int().positive(),
});

export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;


// TICKET PARAM (for update & delete)
export const ticketParamSchema = z.object({
  id: z.string().uuid(),
});

export type TicketParamInput = z.infer<typeof ticketParamSchema>;
