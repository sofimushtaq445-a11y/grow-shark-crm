import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const accounts = [
      {
        name: "Admin",
        email: "admin@growsharks.com",
        password: "admin123",
        role: "admin",
        department: "Management",
        phone: "1234567890",
        salary: 100000,
        status: "Active",
      },
      {
        name: "CTO",
        email: "cto@growsharks.com",
        password: "cto123",
        role: "cto",
        department: "Engineering",
        phone: "1234567891",
        salary: 90000,
        status: "Active",
      },
      {
        name: "Marketing Manager",
        email: "marketing@growsharks.com",
        password: "marketing123",
        role: "marketing_manager",
        department: "Marketing",
        phone: "1234567892",
        salary: 80000,
        status: "Active",
      },
    ];

    for (const acc of accounts) {
      const existing = await User.findOne({ email: acc.email });
      const hashedPassword = await bcrypt.hash(acc.password, 10);

      if (!existing) {
        await User.create({ ...acc, password: hashedPassword });
        console.log(`Created: ${acc.email} (${acc.role})`);
      } else {
        existing.password = hashedPassword;
        existing.role = acc.role;
        existing.name = acc.name;
        existing.department = acc.department;
        existing.salary = acc.salary;
        existing.status = acc.status;
        await existing.save();
        console.log(`Updated: ${acc.email} (${acc.role})`);
      }
    }

    console.log("\nSeed accounts:");
    console.log("  Admin:     admin@growsharks.com / admin123");
    console.log("  CTO:       cto@growsharks.com / cto123");
    console.log("  Marketing: marketing@growsharks.com / marketing123");
    console.log("\nSeeding completed successfully!");

    mongoose.connection.close();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedUsers();
