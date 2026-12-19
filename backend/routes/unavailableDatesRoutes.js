import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    getDates,
    addDates,
    removeDates
} from "../controllers/unavailableDatesController.js";

const router = express.Router();

router.get("/", authMiddleware, getDates);

router.post("/", authMiddleware, addDates);

router.delete("/:id", authMiddleware, removeDates);

export default router;