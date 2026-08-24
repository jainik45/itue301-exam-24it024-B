const express = require("express");
const authGuard = require("../middleware/authGuard");

const router = express.Router();

router.get("/", authGuard, (req, res) => {
  res.status(200).json([
    {
      id: 1,
      name: "Rahul",
      specialization: "Strength Training",
      available: true
    },
    {
      id: 2,
      name: "Priya",
      specialization: "Yoga",
      available: false
    }
  ]);
});

module.exports = router;