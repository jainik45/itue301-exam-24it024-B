const express = require("express");
const authGuard = require("../middleware/authGuard");

const router = express.Router();

router.get("/", authGuard, (req, res) => {
  res.status(200).json([
    {
      id: 1,
      memberId: 1,
      trainerId: 1,
      className: "Strength Training",
      date: "2026-08-24",
      timeSlot: "10:00 AM",
      status: "booked"
    }
  ]);
});

router.post("/", authGuard, (req, res) => {
  res.status(201).json({
    message: "Booking created",
    booking: req.body
  });
});

module.exports = router;