const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json([
    {
      id: 1,
      name: "Rahul",
      email: "rahul@gmail.com",
      membershipType: "premium"
    }
  ]);
});

router.post("/", (req, res) => {
  res.status(201).json({
    message: "Member created",
    member: req.body
  });
});

module.exports = router;