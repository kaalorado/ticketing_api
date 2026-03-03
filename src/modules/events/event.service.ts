import pool from '../../config/db.js';
import type { CreateEventInput, UpdateEventInput } from './event.validator.js';

export async function createEvent(
  data: CreateEventInput,
  userId: string
  ) {
  const result = await pool.query(
    `
    INSERT INTO events (title, description, location, event_date, price, capacity, creator_id, reminder_enabled, reminder_sent)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
    `,
    [
      data.title,
      data.description,
      data.location,
      data.event_date,
      data.price,
      data.capacity,
      userId,
      data.reminder_enabled ?? false, // default to false if not provided
      false // reminder_sent always starts as false
    ]
  );

  return result.rows[0];
}

export async function getAllEvents() {
  const result = await pool.query(`
    SELECT 
      e.*,
      u.full_name AS creator
    FROM events e
    JOIN users u 
      ON e.creator_id = u.id
    ORDER BY e.event_date ASC
  `);

  return result.rows;
}


export async function getEventById(eventId: string) {
  const result = await pool.query(
    `
    SELECT 
      e.*,
      u.full_name AS creator
    FROM events e
    JOIN users u 
      ON e.creator_id = u.id
    WHERE e.id = $1
    `,
    [eventId]
  );

  return result.rows[0] ?? null;
}



export async function updateEvent(
  eventId: string,
  data: UpdateEventInput,
  userId: string
) {
  const result = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      event_date = COALESCE($3, event_date),
      location = COALESCE($4, location),
      price = COALESCE($5, price),
      capacity = COALESCE($6, capacity),
      updated_at = NOW()
    WHERE id = $7 AND creator_id = $8
    RETURNING *
    `,
    [
      data.title ?? null,
      data.description ?? null,
      data.event_date ? new Date(data.event_date) : null,
      data.location ?? null,
      data.price ?? null,
      data.capacity ?? null,
      eventId,
      userId,
    ]
  );

  return result.rows[0] ?? null;
}


export async function deleteEvent(eventId: string, userId: string) {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1 AND creator_id = $2
    `,
    [eventId, userId]
  );

  return (result.rowCount ?? 0) > 0;
}




