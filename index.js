import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";

/* ================= ENV ================= */
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const PORT = process.env.PORT || 4000;

/* 🔐 HARD FAIL IF SECRET MISSING */
if (!JWT_SECRET) {
  console.error("❌ JWT_SECRET missing in .env file");
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(cors());

/* ================= MONGODB ================= */
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  });

/* ================= USER SCHEMA ================= */
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "resident", "manager"],
      default: "resident",
    },
    apartmentNumber: {
      type: String,
      required: function () {
        return this.role === "resident";
      },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

/* ================= BOOKING SCHEMA ================= */
const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    property: { type: String, required: true },
    startDate: Date,
    endDate: Date,
    amount: Number,
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

const Booking = mongoose.model("Booking", bookingSchema);

/* ================= AUTH MIDDLEWARE ================= */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

/* ================= REGISTER ================= */
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, password, role, apartmentNumber } = req.body;

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(400).json({ message: "User already exists" });

    const user = new User({
      username,
      email,
      password,
      role: role || "resident",
      apartmentNumber: role === "resident" ? apartmentNumber : undefined,
    });

    await user.save();
    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ================= LOGIN ================= */
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        apartmentNumber: user.apartmentNumber,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ================= CREATE BOOKING ================= */
app.post("/api/bookings", authMiddleware, async (req, res) => {
  try {
    const booking = new Booking({
      bookingId: uuidv4(),
      user: req.user.id,
      ...req.body,
    });

    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ================= GET BOOKINGS ================= */
app.get("/api/bookings", authMiddleware, async (req, res) => {
  const filter = req.user.role === "resident" ? { user: req.user.id } : {};
  const bookings = await Booking.find(filter).populate(
    "user",
    "username email role",
  );
  res.json(bookings);
});

/* ================= START SERVER ================= */
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`),
);
