import { Router } from "express";
import {
  buyTicket,
  updateTicket,
  deleteTicket,
} from "./ticket.controller";
import { requireAuth } from "../../middleware/auth.middleware";

const router = Router();


//   BUY TICKET

router.post("/", requireAuth, buyTicket);


// UPDATE TICKET
router.patch("/:id", requireAuth, updateTicket);



// DELETE TICKET

router.delete("/:id", requireAuth, deleteTicket);


export default router;
