import cron from "node-cron";
import pool from "../../config/db";

export function startNotificationJob() {
  // Runs every minute (for testing)
  cron.schedule("* * * * *", async () => {
    console.log("Checking for event reminders...");

    try {
      //  Find events happening tomorrow with reminder enabled and not yet sent
      const { rows: events } = await pool.query(
        `
        SELECT *
        FROM events
        WHERE reminder_enable = true
          AND reminder_sent = false
          AND DATE(event_date) = CURRENT_DATE + INTERVAL '1 day'
        `
      );

      if (events.length === 0) {
        console.log("No events needing reminders.");
        return;
      }

      for (const event of events) {

        // Bulk insert notifications for ALL users
        // This inserts one notification per user in a single SQL query
        await pool.query(
          `
          INSERT INTO notifications (user_id, event_id, message, read, created_at)
          SELECT 
            users.id,
            $1,
            $2,
            false,
            NOW()
          FROM users
          `,
          [
            event.id,
            `Reminder: Event "${event.title}" is happening tomorrow at ${event.event_date}`
          ]
        );

        //  Mark event as reminder sent (so it doesn't send again)
        await pool.query(
          `
          UPDATE events
          SET reminder_sent = true
          WHERE id = $1
          `,
          [event.id]
        );

        console.log(`Reminder sent for event: ${event.title}`);
      }

    } catch (error) {
      console.error(" Error running notification cron job:", error);
    }
  });
}



export async function getUserNotifications(userId: string) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM notifications
    WHERE user_id = $1
    ORDER BY created_at DESC
    `,
    [userId]
  );

  return rows;
}

// Mark a notification as read
export async function markAsRead(notificationId: string, userId: string) {
  const { rows } = await pool.query(
    `
    UPDATE notifications
    SET read = true
    WHERE id = $1 AND user_id = $2
    RETURNING *
    `,
    [notificationId, userId]
  );

  return rows[0];
}

// Count unread notifications for a user
export async function getUnreadNotificationCount(userId: string) {
  const { rows } = await pool.query(
    `
    SELECT COUNT(*) AS count
    FROM notifications
    WHERE user_id = $1 AND read = false
    `,
    [userId]
  );

  return parseInt(rows[0].count, 10);
}