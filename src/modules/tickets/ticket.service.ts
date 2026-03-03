import pool from "../../config/db";

export const buyTicket = async (
  userId: string,
  eventId: string,
  quantity: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    //  Check event exists
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw new Error("Event not found");
    }

    const event = eventResult.rows[0];

    //  Check capacity
    if (quantity > event.capacity) {
      throw new Error("Not enough tickets available");
    }

    // Reduce event capacity
    await client.query(
      `
      UPDATE events
      SET capacity = capacity - $1
      WHERE id = $2
      `,
      [quantity, eventId]
    );

    // Insert ticket
    const ticketResult = await client.query(
      `
      INSERT INTO tickets
      (event_id, user_id, quantity)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [eventId, userId, quantity]
    );

    await client.query("COMMIT");

    return ticketResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

//update ticket
export const updateTicket = async (
  ticketId: string,
  userId: string,
  quantity: number
) => {
  const result = await pool.query(
    `
    UPDATE tickets
    SET quantity = $1
    WHERE id = $2 AND user_id = $3
    RETURNING *
    `,
    [quantity, ticketId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error("Ticket not found or not authorized");
  }

  return result.rows[0];
};


//delete ticket
export const deleteTicket = async (
  ticketId: string,
  userId: string
) => {
  const result = await pool.query(
    `
    DELETE FROM tickets
    WHERE id = $1 AND user_id = $2
    RETURNING *
    `,
    [ticketId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error("Ticket not found or not authorized");
  }

  return result.rows[0];
};
