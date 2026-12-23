
const mongoose = require("mongoose");

const clubModel = new mongoose.Schema(
    {
        // Category/type of club
        // e.g. SPORTS CLUB, FOOD CLUB, ART & CRAFT
        club: {
            type: String,
            required: true,
            trim: true,
        },

        // Actual name of the club
        // e.g. POWER PLAY, THE TASTY TABLE
        clubName: {
            type: String,
            required: true,
            trim: true,
        },

        // Faculty member responsible for the club
        professorInCharge: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "faculty",
            required: true,
        },

        // Faculty coordinators
        coordinators: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "faculty",
            }],
            default: [],
        },

        // Student sub-coordinators
        subCoordinators: {
            type: [String],
            default: [],
        },

        // Activities conducted by the club
        activitiesDescription: {
            type: [String],
            default: [],
        },

        // Main objective of the club
        aim: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

clubModel.index({ club: 1 });
clubModel.index({ clubName: 1 });
clubModel.index({ professorInCharge: 1 });
clubModel.index({ coordinators: 1 });

module.exports = mongoose.model("club", clubModel);
