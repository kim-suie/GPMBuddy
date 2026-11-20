
const mongoose = require("mongoose");

const clubModel = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    facultyCoordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "faculty",
    },

    studentCoordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "student",
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "student",
      },
    ],

    logo: {
      type: String,
      trim: true,
    },

    vision: {
      type: String,
      trim: true,
    },

    mission: [
      {
        type: String,
        trim: true,
      },
    ],

    activities: [
      {
        type: String,
        trim: true,
      },
    ],

    achievements: [
      {
        type: String,
        trim: true,
      },
    ],

    establishedDate: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("club", clubModel);
