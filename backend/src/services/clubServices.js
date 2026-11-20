
const AcademicInfo = require("../models/academicInfo");

// Get academic information
exports.getAcademicInfo = async () => {
    return await AcademicInfo.findOne().lean();
};

// Get valid academic section names
exports.getValidAcademicSections = async () => {
    const excludedFields = ["_id", "createdAt", "updatedAt", "__v"];

    const data = await AcademicInfo.findOne().lean();

    if (!data) {
        return [];
    }

    const sectionNames = Object.keys(data).filter(
        (key) => !excludedFields.includes(key)
    );

    return sectionNames;
};

// Create or update academic information
exports.upsertAcademicInfo = async (data) => {
    let academicInfo = await AcademicInfo.findOne();

    if (academicInfo) {

        // Admission
        if (data.admission !== undefined) {
            Object.assign(academicInfo.admission, data.admission);
        }

        // Registration
        if (data.registration !== undefined) {
            Object.assign(academicInfo.registration, data.registration);
        }

        // Enrollment
        if (data.enrollment !== undefined) {
            Object.assign(academicInfo.enrollment, data.enrollment);
        }

        // Examination
        if (data.examination !== undefined) {
            Object.assign(academicInfo.examination, data.examination);
        }

        // Curriculum
        if (data.curriculum !== undefined) {
            academicInfo.curriculum = data.curriculum;
        }

        // Disciplinary Rules
        if (data.disciplinaryRules !== undefined) {
            academicInfo.disciplinaryRules = data.disciplinaryRules;
        }

        // Academic Calendar
        if (data.academicCalendar !== undefined) {
            academicInfo.academicCalendar = data.academicCalendar;
        }

        await academicInfo.save();

    } else {
        academicInfo = await AcademicInfo.create(data);
    }

    return academicInfo;
};
