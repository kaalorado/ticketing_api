import express from 'express';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes.js';

import eventRoutes from './modules/events/event.routes';

import ticketRoutes from './modules/tickets/ticket.routes';
import { startNotificationJob } from "./modules/notifications/notification.service";


const app = express();

app.use(express.json());

app.use('/auth', authRoutes);
app.use('/users', userRoutes);

app.use('/events', eventRoutes);

app.use('/tickets', ticketRoutes);
startNotificationJob();
export default app;
