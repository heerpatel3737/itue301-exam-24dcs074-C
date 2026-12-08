const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

const VALID_STATUSES = [
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

const generateAppointmentNo = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const timePart = Date.now().toString().slice(-6);
  return `MS${timePart}${randomDigits}`;
};

const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType } = req.body;
    const appointmentDate = req.normalizedDate;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Selected doctor is currently unavailable for booking.",
      });
    }

    const existingClash = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existingClash) {
      return res.status(409).json({
        success: false,
        message:
          "This time slot is already booked for the selected doctor. Please choose another slot.",
      });
    }

    // Fee calculation is enforced strictly on the backend
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked",
    });

    await appointment.populate("doctorId", "name specialization consultationFee");

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment,
    });
  } catch (err) {
    next(err);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization consultationFee")
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    next(err);
  }
};

const getAllAppointments = async (_req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email phone")
      .sort({ date: 1, timeSlot: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    next(err);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only cancel your own appointments.",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'.`,
      });
    }

    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization consultationFee");

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment,
    });
  } catch (err) {
    next(err);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    await appointment.populate("patientId", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
