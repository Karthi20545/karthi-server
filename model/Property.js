const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    type: {
      type: String,
      enum: [
        "hotel",
        "apartment",
        "villa",
        "cottage",
        "resort",
        "hostel",
        "bungalow",
      ],
      required: true,
    },
    category: {
      type: String,
      enum: ["budget", "standard", "luxury", "premium"],
      default: "standard",
    },
    bedrooms: {
      type: Number,
      min: 1,
    },
    bathrooms: {
      type: Number,
      min: 1,
    },
    maxGuests: {
      type: Number,
      required: true,
      min: 1,
    },
    amenities: [String],
    images: [String],
    available: {
      type: Boolean,
      default: true,
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],
    features: {
      hasWifi: { type: Boolean, default: false },
      hasPool: { type: Boolean, default: false },
      hasGym: { type: Boolean, default: false },
      hasParking: { type: Boolean, default: false },
      hasKitchen: { type: Boolean, default: false },
      hasAC: { type: Boolean, default: false },
      hasTV: { type: Boolean, default: false },
      hasLaundry: { type: Boolean, default: false },
      isPetFriendly: { type: Boolean, default: false },
      isSmokeFree: { type: Boolean, default: true },
    },
    rules: [String],
    cancellationPolicy: {
      type: String,
      enum: ["flexible", "moderate", "strict"],
      default: "moderate",
    },
    checkInTime: {
      type: String,
      default: "14:00",
    },
    checkOutTime: {
      type: String,
      default: "11:00",
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
propertySchema.index({ location: "text", name: "text", description: "text" });
propertySchema.index({ price: 1 });
propertySchema.index({ type: 1 });
propertySchema.index({ rating: -1 });

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
