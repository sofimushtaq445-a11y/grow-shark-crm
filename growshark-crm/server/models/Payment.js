import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: true,
      trim: true,
    },

    projectName: {
      type: String,
      default: "",
      trim: true,
    },

    service: {
      type: String,
      default: "Website",
    },

    total: {
      type: Number,
      required: true,
      default: 0,
    },

    paid: {
      type: Number,
      default: 0,
    },

    remaining: {
      type: Number,
      default: 0,
    },

    method: {
      type: String,
      default: "Cash",
    },

    status: {
      type: String,
      default: "Pending",
    },

    date: {
      type: Date,
    },

    notes: {
      type: String,
      default: "",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Payment", paymentSchema);
