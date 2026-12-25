
import { Router } from "express";

import {
  synchronizeNdrController,
} from "../controllers/ndr.controller.js";

const router = Router();

router.post("/sync", synchronizeNdrController);

export default router;
