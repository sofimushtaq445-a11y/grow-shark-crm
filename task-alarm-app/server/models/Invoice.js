import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    clientName: {
      type: String,
      required: true,
      trim: true,
    },
    clientEmail: {
      type: String,
      default: "",
    },
    clientPhone: {
      type: String,
      default: "",
    },
    clientAddress: {
      type: String,
      default: "",
    },
    projectName: {
      type: String,
      default: "",
    },
    serviceType: {
      type: String,
      default: "Website",
    },
    items: [
      {
        service: { type: String, default: "" },
        description: { type: String, default: "" },
        quantity: { type: Number, default: 1 },
        rate: { type: Number, default: 0 },
      }
    ],
    subtotal: {
      type: Number,
      default: 0,
    },
    taxPercent: {
      type: Number,
      default: 18,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      default: "Unpaid",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Invoice", invoiceSchema);
