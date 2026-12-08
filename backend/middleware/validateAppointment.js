const mongoose = require("mongoose");
const { ALLOWED_TIME_SLOTS } = require("../models/Appointment");

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing doctorId.",
    });
  }

  if (!date || typeof date !== "string") {
    return res.status(400).json({
      success: false,
      message: "Appointment date is required.",
    });
  }

  const dateMatch = date.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  let parsedDate;

  if (dateMatch) {
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    parsedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid calendar date.",
      });
    }
  } else {
    const raw = new Date(date);
    if (Number.isNaN(raw.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date format.",
      });
    }
    parsedDate = new Date(
      Date.UTC(raw.getUTCFullYear(), raw.getUTCMonth(), raw.getUTCDate())
    );
  }

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (parsedDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past.",
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(", ")}.`,
    });
  }

  if (!visitType || !["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visitType. Must be 'in-person' or 'video'.",
    });
  }

  req.normalizedDate = parsedDate;
  next();
};

module.exports = validateAppointment;
