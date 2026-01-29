// models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  // Apartment Details
  apartmentId: { type: Number, required: true },
  apartmentTitle: { type: String, required: true },
  apartmentLocation: { type: String, required: true },
  apartmentPrice: { type: Number, required: true },
  apartmentImage: { type: String, required: true },

  // Tenant Details
  tenantName: { type: String, required: true },
  tenantEmail: { type: String, required: true },
  tenantPhone: { type: String, required: true },

  // Booking Details
  moveInDate: { type: Date, required: true },
  durationMonths: { type: Number, required: true },
  totalAmount: { type: Number, required: true },

  // Payment Details
  paymentMethod: { type: String, required: true },

  // Status
  status: { type: String, default: "pending" },

  // Metadata
  beds: { type: Number, required: true },
  baths: { type: Number, required: true },
  area: { type: String, required: true },
  deposit: { type: Number, required: true },

  // Timestamps
  bookedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Booking", bookingSchema);
