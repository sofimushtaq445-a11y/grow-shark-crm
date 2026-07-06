import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      default: "",
      trim: true,
    },

    contact: {
      type: String,
      default: "",
      trim: true,
    },

    company: {
      type: String,
      default: "",
      trim: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    service: {
      type: String,
      default: "Other",
    },

    projectType: {
      type: String,
      default: "Website Development",
    },

    requirements: {
      type: String,
      default: "",
    },

    followUp: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      default: "Pending",
      enum: ["Pending", "Follow-up", "Converted", "Not Interested"],
    },

    budget: {
      type: Number,
      default: 0,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    notes: {
      type: String,
      default: "",
    },

    leadSource: {
      type: String,
      default: "Direct",
    },

    referrerName: {
      type: String,
      default: "",
    },

    dateAdded: {
      type: Date,
      default: Date.now,
    },

    serviceType: {
      type: String,
      default: "Website",
    },

    communicationLogs: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },

    convertedAt: {
      type: Date,
    },

    convertedRequirements: {
      type: String,
      default: "",
    },

    convertedDeadline: {
      type: Date,
    },

    convertedBudget: {
      type: Number,
      default: 0,
    },

    convertedAdvance: {
      type: Number,
      default: 0,
    },

    convertedRemaining: {
      type: Number,
      default: 0,
    },

    projectStatus: {
      type: String,
      default: "In Progress",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Lead", leadSchema);
