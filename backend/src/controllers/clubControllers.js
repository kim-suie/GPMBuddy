
const clubServices = require("../services/clubServices");
const success = require("../utils/successResponseUtil");
const ApiError = require("../utils/ApiError");

exports.getClubs = async (req, res) => {
    const data = await clubServices.getClubs();
    success(res, 200, "Clubs found", data);
}

exports.getClubById = async (req, res) => {
    const data = await clubServices.getClubById(req.params);
    if (!data) {
        throw new ApiError(404, "Club not found!");
    }
    success(res, 200, "Club found successfully", data);
}

exports.createClub = async (req, res) => {
    const createdClub = await clubServices.createClub(req.body);
    if (!createdClub) {
        throw new ApiError(400, "Club not created!");
    }
    success(res, 201, "Club created successfully", createdClub);
}

exports.updateClub = async (req, res) => {
    const updatedClub = await clubServices.updateClub(req);
    if (!updatedClub) {
        throw new ApiError(400, "Club not updated!");
    }
    success(res, 200, "Club updated successfully", updatedClub);
}

exports.deleteClub = async (req, res) => {
    const deletedClub = await clubServices.deleteClub(req.params);
    if (!deletedClub) {
        throw new ApiError(400, "Club not deleted!");
    }
    success(res, 200, "Club deleted successfully", deletedClub);
}

exports.toggleClubStatus = async (req, res) => {
    const updatedClub = await clubServices.toggleClubStatus(req.params);
    if (!updatedClub) {
        throw new ApiError(400, "Club status not updated!");
    }
    success(res, 200, "Club status updated successfully", updatedClub);
}
