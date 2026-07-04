import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    department: {
      type: String,
      default: "",
    },

    salary: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      default: "Active",
    },

    role: {
      type: String,
      default: "employee",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);