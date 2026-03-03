import { Request, Response } from "express";
import { buyTicketSchema, updateTicketSchema, ticketParamSchema  } from "./ticket.validator";
import * as ticketService from "./ticket.service";
import { ZodError } from "zod";

interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

export const buyTicket = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Proper Zod validation
    const validated = buyTicketSchema.parse(req.body);

    const ticket = await ticketService.buyTicket(
      userId,
      validated.eventId,
      validated.quantity
    );

    return res.status(201).json({
      success: true,
      message: "Ticket purchased successfully",
      data: ticket,
    });

  } catch (error: any) {

    // Handle Zod validation errors
    if (error instanceof ZodError) {
  return res.status(400).json({
    success: false,
    message: error.issues,
  });
}


    //  Handle business logic errors
    if (error.message === "Event not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Not enough tickets available") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

//update ticket
export const updateTicket = async (req: Request, res: Response) => {
  try {
    // Validate params
    const { id } = ticketParamSchema.parse(req.params);

    // Validate body
    const { quantity } = updateTicketSchema.parse(req.body);

    const updatedTicket = await ticketService.updateTicket(
      id,
      req.user.userId,
      quantity
    );

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully",
      data: updatedTicket,
    });

  } catch (error) {

    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues,
      });
    }

    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Update failed",
    });
  }
};


//delete event
export const deleteTicket = async (req: Request, res: Response) => {
  try {
    // Validate params
    const { id } = ticketParamSchema.parse(req.params);

    const deletedTicket = await ticketService.deleteTicket(
      id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Ticket deleted successfully",
      data: deletedTicket,
    });

  } catch (error) {

    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues,
      });
    }

    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Delete failed",
    });
  }
};
