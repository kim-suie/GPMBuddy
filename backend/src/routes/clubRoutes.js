const express = require("express");
const router = express.Router();

const clubControllers = require("../controllers/clubControllers");
const authenticate = require("../middleware/authenticateMiddlewares");

// Get all clubs
router.get("/", clubControllers.getClubs);

// Get club by ID
router.get("/id/:id", clubControllers.getClubById);

// Create club
router.post("/create/", authenticate, clubControllers.createClub);

// Update club
router.put("/update/:id", authenticate, clubControllers.updateClub);

// Delete club
router.delete("/delete/:id", authenticate, clubControllers.deleteClub);

module.exports = router;
