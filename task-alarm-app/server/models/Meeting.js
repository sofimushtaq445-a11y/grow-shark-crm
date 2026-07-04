import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: true,
    },

    company: {
      type: String,
    },

    meetingDate: {
      type: Date,
      required: true,
    },

    meetingTime: {
      type: String,
      required: true,
    },

    meetingType: {
      type: String,
      default: "Online",
    },

    status: {
      type: String,
      default: "Scheduled",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Meeting", meetingSchema);