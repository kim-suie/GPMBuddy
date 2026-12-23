
const mongoose = require("mongoose");

const Club = require("../models/club");
const facultyServices = require("./facultyServices");
const ApiError = require("../utils/ApiError");


// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// Normalize a faculty name
const normalizeName = (name) => {

    if (typeof name !== "string") {
        throw new ApiError(400, "Faculty name must be a string!");
    }

    const value = name.trim().replace(/\s+/g, " ");

    if (!value) {
        throw new ApiError(400, "Faculty name cannot be empty!");
    }

    return value;
};


// Parse an array received through JSON or FormData
const parseArray = (rawValue, fieldName) => {

    let values = rawValue;

    if (typeof values === "string") {
        try {
            values = JSON.parse(values);
        } catch {
            throw new ApiError(400, `Invalid ${fieldName} format!`);
        }
    }

    if (!Array.isArray(values)) {
        throw new ApiError(400, `${fieldName} must be an array!`);
    }

    return values;
};


// Resolve a faculty name into an existing Faculty document
const resolveFacultyByName = async (rawName) => {

    const name = normalizeName(rawName);

    // Existing searchFaculty performs partial matching.
    // We therefore perform an exact-name check after searching.
    const matches = await facultyServices.searchFaculty({
        search: name
    });

    const exactMatches = matches.filter(
        faculty =>
            faculty.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (exactMatches.length === 0) {
        throw new ApiError(
            404,
            `Faculty "${name}" not found!`
        );
    }

    if (exactMatches.length > 1) {
        throw new ApiError(
            409,
            `Multiple faculty members found with the name "${name}". Please use a unique name.`
        );
    }

    return exactMatches[0];
};


// Resolve multiple faculty names
const resolveFacultyNames = async (rawNames, fieldName) => {

    const names = parseArray(rawNames, fieldName);

    const seen = new Set();
    const result = [];

    for (const rawName of names) {

        const name = normalizeName(rawName);
        const normalized = name.toLowerCase();

        // Prevent duplicate names
        if (seen.has(normalized)) {
            throw new ApiError(
                400,
                `Duplicate faculty name "${name}" in ${fieldName}!`
            );
        }

        seen.add(normalized);

        const faculty = await resolveFacultyByName(name);

        result.push(faculty._id);
    }

    return result;
};


// Normalize student sub-coordinator names.
// No Faculty collection lookup is performed.
const normalizeSubCoordinators = (rawValue) => {

    const names = parseArray(
        rawValue,
        "subCoordinators"
    );

    const seen = new Set();
    const result = [];

    for (const rawName of names) {

        if (typeof rawName !== "string") {
            throw new ApiError(
                400,
                "Each sub-coordinator name must be a string!"
            );
        }

        const name = rawName.trim().replace(/\s+/g, " ");

        if (!name) {
            throw new ApiError(
                400,
                "Sub-coordinator name cannot be empty!"
            );
        }

        const normalized = name.toLowerCase();

        if (seen.has(normalized)) {
            throw new ApiError(
                400,
                `Duplicate sub-coordinator name "${name}"!`
            );
        }

        seen.add(normalized);
        result.push(name);
    }

    return result;
};


// Populate faculty information consistently
const populateClub = (query) => {

    return query
        .populate({
            path: "professorInCharge",
            select: "name department",
            populate: {
                path: "department",
                select: "name"
            }
        })
        .populate({
            path: "coordinators",
            select: "name department",
            populate: {
                path: "department",
                select: "name"
            }
        });
};


// Create club
exports.createClub = async (body) => {

    if (!body.professorInCharge) {
        throw new ApiError(
            400,
            "Professor in-charge is required!"
        );
    }

    // Resolve professor name
    const professor = await resolveFacultyByName(
        body.professorInCharge
    );

    // Resolve coordinator names
    const coordinators = await resolveFacultyNames(
        body.coordinators || [],
        "coordinators"
    );

    // Prevent professor in-charge from appearing again
    // in the coordinators list
    const professorId = professor._id.toString();

    if (
        coordinators.some(
            id => id.toString() === professorId
        )
    ) {
        throw new ApiError(
            400,
            "Professor in-charge cannot also be a coordinator!"
        );
    }

    // Normalize sub-coordinator names without database lookup
    const subCoordinators = normalizeSubCoordinators(
        body.subCoordinators || []
    );

    const club = await Club.create({

        club: body.club,
        clubName: body.clubName,

        professorInCharge: professor._id,

        coordinators,

        subCoordinators,

        activitiesDescription: body.activitiesDescription || [],

        aim: body.aim || "",
    });

    return await populateClub(
        Club.findById(club._id)
    );
};


// Get all clubs
exports.getClubs = async () => {

    return await populateClub(
        Club.find()
    ).sort({
        club: 1,
        clubName: 1
    });
};


// Search clubs
exports.searchClubs = async (body) => {

    const filter = {};

    if (body.club) {

        filter.club = {
            $regex: escapeRegex(body.club.trim()),
            $options: "i"
        };
    }

    if (body.clubName) {

        filter.clubName = {
            $regex: escapeRegex(body.clubName.trim()),
            $options: "i"
        };
    }

    if (body.search) {

        const search = escapeRegex(body.search.trim());

        if (search) {

            filter.$or = [
                {
                    club: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    clubName: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    activitiesDescription: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    aim: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }
    }

    return await populateClub(
        Club.find(filter)
    ).sort({
        club: 1,
        clubName: 1
    });
};


// Get club by ID
exports.getClubById = async (params) => {

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
        throw new ApiError(400, "Invalid club ID!");
    }

    return await populateClub(
        Club.findById(params.id)
    );
};


// Update club
exports.updateClub = async (req) => {

    const { id } = req.params;
    const body = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid club ID!");
    }

    const club = await Club.findById(id);

    if (!club) {
        throw new ApiError(404, "Club not found!");
    }


    if (body.club !== undefined) {
        club.club = body.club;
    }

    if (body.clubName !== undefined) {
        club.clubName = body.clubName;
    }


    // Resolve professor name
    if (body.professorInCharge !== undefined) {

        const professor = await resolveFacultyByName(
            body.professorInCharge
        );

        club.professorInCharge = professor._id;
    }


    // Resolve coordinator names
    if (body.coordinators !== undefined) {

        club.coordinators = await resolveFacultyNames(
            body.coordinators,
            "coordinators"
        );
    }


    // Validate professor/coordinator separation
    const professorId =
        club.professorInCharge.toString();

    if (
        club.coordinators.some(
            id => id.toString() === professorId
        )
    ) {
        throw new ApiError(
            400,
            "Professor in-charge cannot also be a coordinator!"
        );
    }


    // Normalize sub-coordinator names
    if (body.subCoordinators !== undefined) {

        club.subCoordinators = normalizeSubCoordinators(
            body.subCoordinators
        );
    }


    if (body.activitiesDescription !== undefined) {
        club.activitiesDescription = body.activitiesDescription;
    }

    if (body.aim !== undefined) {
        club.aim = body.aim;
    }


    await club.save();

    return await populateClub(
        Club.findById(club._id)
    );
};


// Delete club
exports.deleteClub = async (params) => {

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
        throw new ApiError(400, "Invalid club ID!");
    }

    const club = await populateClub(
        Club.findOneAndDelete({
            _id: params.id
        })
    );

    if (!club) {
        throw new ApiError(404, "Club not found!");
    }

    return club;
};
