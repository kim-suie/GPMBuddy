
const express = require("express");

const router = express.Router();

const clubControllers = require("../controllers/clubControllers");

const authenticate = require("../middleware/authenticateMiddlewares");

// Get all clubs
router.get("/", clubControllers.getClubs);

// Get club by ID
router.get("/id/:id", clubControllers.getClubById);

// Create club
router.post("/", authenticate, clubControllers.createClub);

// Update club
router.put("/:id", authenticate, clubControllers.updateClub);

// Delete club
router.delete("/:id", authenticate, clubControllers.deleteClub);

// Activate / Deactivate club
router.patch("/:id/status", authenticate, clubControllers.toggleClubStatus);

module.exports = router;
