import { Request, Response } from 'express';
import {
  createEventSchema,
  updateEventSchema,
} from './event.validator';
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from './event.service';

//create event

export async function create(req: Request, res: Response) {
  const parsed = createEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(parsed.error);
  }
  const event = await createEvent(parsed.data, req.user!.userId);
  res.status(201).json(event);
}
 // get ll event
export async function getAll(req: Request, res: Response) {
  const events = await getAllEvents();
  res.json(events);
}

//get single event
export async function getOne(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;

  const event = await getEventById(id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  return res.json(event);
}


//update event
export async function update(
  req: Request<{ id: string }>,
  res: Response
) {
  const parsed = updateEventSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(parsed.error);
  }

  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { id } = req.params;

  const event = await updateEvent(
    id,
    parsed.data,
    req.user.userId
  );

  if (!event) {
    return res.status(403).json({ message: 'Not allowed' });
  }

  return res.json(event);
}


//delete event
export async function remove(
  req: Request<{ id: string }>,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const deleted = await deleteEvent(
    req.params.id,
    req.user.userId
  );

  if (!deleted) {
    return res.status(403).json({
      message: "Not allowed or event not found",
    });
  }

  return res.status(204).send();
}






