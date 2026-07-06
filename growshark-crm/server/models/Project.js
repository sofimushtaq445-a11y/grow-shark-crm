import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      default: "",
      trim: true,
    },

    projectName: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      default: "Pending",
    },

    budget: {
      type: Number,
      default: 0,
    },

    startDate: {
      type: Date,
      default: Date.now,
    },

    deadline: {
      type: Date,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    description: {
      type: String,
      default: "",
    },

    requirements: {
      type: String,
      default: "",
    },

    advance: {
      type: Number,
      default: 0,
    },

    remaining: {
      type: Number,
      default: 0,
    },

    communicationLogs: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Project", projectSchema);