const mongoose = require("mongoose");
const Club = require("../models/club");
const ApiError = require("../utils/ApiError");

const CLUB_FIELDS = [
  "name",
  "code",
  "description",
  "category",
  "facultyCoordinator",
  "studentCoordinator",
  "members",
  "logo",
  "vision",
  "mission",
  "activities",
  "achievements",
  "establishedDate",
  "isActive",
];

const pickClubFields = (body = {}) => Object.fromEntries(
  CLUB_FIELDS
    .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
    .map((field) => [field, body[field]])
);

const requireValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid club ID!");
  }
};

exports.getClubs = async () => Club.find().sort({ name: 1 }).lean();

exports.getClubById = async ({ id }) => {
  requireValidId(id);
  return Club.findById(id).lean();
};

exports.createClub = async (body) => {
  const data = pickClubFields(body);
  for (const field of ["facultyCoordinator", "studentCoordinator", "establishedDate"]) {
    if (data[field] === "") delete data[field];
  }
  return Club.create(data);
};

exports.updateClub = async ({ params, body }) => {
  requireValidId(params.id);
  const data = pickClubFields(body);
  for (const field of ["facultyCoordinator", "studentCoordinator", "establishedDate"]) {
    if (data[field] === "") data[field] = null;
  }
  const club = await Club.findByIdAndUpdate(params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!club) throw new ApiError(404, "Club not found!");
  return club;
};

exports.deleteClub = async ({ id }) => {
  requireValidId(id);
  const club = await Club.findByIdAndDelete(id);
  if (!club) throw new ApiError(404, "Club not found!");
  return club;
};

exports.toggleClubStatus = async ({ id }) => {
  requireValidId(id);
  const club = await Club.findById(id);
  if (!club) throw new ApiError(404, "Club not found!");
  club.isActive = !club.isActive;
  await club.save();
  return club;
};
