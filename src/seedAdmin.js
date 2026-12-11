
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import db from "./config/db.js";
import { createAdmin, findAdminByEmail } from "./models/adminModel.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    const name = "GULLY POP Admin";
    const email = "admin@gullypop.in";
    const password = "GullyPop@123";

    const existingAdmin = await findAdminByEmail(email);

    if (existingAdmin) {
      console.log("Admin account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await createAdmin(name, email, hashedPassword);

    console.log("Admin account created successfully.");

  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await db.end();
  }
};

seedAdmin();
