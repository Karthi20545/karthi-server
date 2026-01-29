router.post("/", async (req, res) => {
  // ← middleware-ஐ remove பண்ணுங்க
  console.log("Received booking data:", req.body);

  try {
    const booking = new Booking(req.body);
    const savedBooking = await booking.save();

    console.log("Booking saved successfully:", savedBooking._id);

    res.status(201).json({
      success: true,
      bookingId: savedBooking._id,
      message: "Booking created successfully",
      data: savedBooking,
    });
  } catch (error) {
    console.error("Booking creation FAILED:", error.message);
    console.error("Full error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create booking",
      error: error.message,
    });
  }
});
