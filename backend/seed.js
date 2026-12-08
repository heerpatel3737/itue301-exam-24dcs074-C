require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const SAMPLE_DOCTORS = [
  {
    name: "Dr. Ananya Mehta [Sample]",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Kulkarni [Sample]",
    specialization: "Cardiology",
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: "Dr. Priya Nair [Sample]",
    specialization: "Dermatology",
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: "Dr. Vikram Joshi [Sample]",
    specialization: "Orthopedics",
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: "Dr. Sneha Desai [Sample]",
    specialization: "Pediatrics",
    consultationFee: 600,
    isAvailable: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const doc of SAMPLE_DOCTORS) {
      await Doctor.updateOne(
        { name: doc.name },
        { $setOnInsert: doc },
        { upsert: true }
      );
    }
    console.log("Sample doctors seeded successfully.");

    const doctorEmail = "doctor@medislot.in";
    const existingDoctorUser = await User.findOne({ email: doctorEmail });

    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash("Doctor@123", 10);
      await User.create({
        name: "Dr. Ananya Mehta (Doctor Account)",
        email: doctorEmail,
        password: hashedPassword,
        phone: "9876543210",
        role: "doctor",
      });
      console.log(
        "Seeded doctor login account: doctor@medislot.in / Doctor@123"
      );
    } else {
      console.log("Doctor login account already exists: doctor@medislot.in");
    }
  } catch (err) {
    console.error(`Seeding error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
