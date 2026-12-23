
const clubServices = require("../services/clubServices");
const success = require("../utils/successResponseUtil");
const ApiError = require("../utils/ApiError");


// Get all clubs
exports.getClubs = async (req, res) => {

    const data = await clubServices.getClubs();

    success(res, 200, "Clubs found", data);
};


// Search clubs
exports.searchClubs = async (req, res) => {

    const data = await clubServices.searchClubs(req.body);

    success(res, 200, "Clubs found", data);
};


// Get club by ID
exports.getClubById = async (req, res) => {

    const data = await clubServices.getClubById(req.params);

    if (!data) {
        throw new ApiError(404, "Club not found!");
    }

    success(res, 200, "Club found", data);
};


// Create club
exports.createClub = async (req, res) => {

    const createdClub = await clubServices.createClub(req.body);

    if (!createdClub) {
        throw new ApiError(400, "Club not created!");
    }

    success(res, 201, "Club created successfully", createdClub);
};


// Update club
exports.updateClub = async (req, res) => {

    const updatedClub = await clubServices.updateClub(req);

    if (!updatedClub) {
        throw new ApiError(400, "Club not updated!");
    }

    success(res, 200, "Club updated successfully", updatedClub);
};


// Delete club
exports.deleteClub = async (req, res) => {

    const deletedClub = await clubServices.deleteClub(req.params);

    if (!deletedClub) {
        throw new ApiError(400, "Club not deleted!");
    }

    success(res, 200, "Club deleted successfully", deletedClub);
};
