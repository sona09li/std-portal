import { Router } from "express";
import mongoose from "mongoose";
import Student from "../models/Student.js";

const router = Router();
const requiredFields = [
  "name",
  "email",
  "phone",
  "department",
  "registerNumber",
  "yearOfStudy",
];

function validateStudent(body) {
  for (const field of requiredFields) {
    if (
      body[field] === undefined ||
      body[field] === null ||
      String(body[field]).trim() === ""
    ) {
      return `${field} is required.`;
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email).trim())) {
    return "Enter a valid email address.";
  }
  return null;
}

function studentValues(body) {
  return {
    name: String(body.name).trim(),
    email: String(body.email).trim().toLowerCase(),
    phone: String(body.phone).trim(),
    department: String(body.department).trim(),
    registerNumber: String(body.registerNumber).trim(),
    yearOfStudy: String(body.yearOfStudy).trim(),
  };
}

router.get("/count", async (req, res, next) => {
  try {
    return res.json({ count: await Student.countDocuments() });
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    return res.json(await Student.find().sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const validationError = validateStudent(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const student = await Student.create(studentValues(req.body));
    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }
    const validationError = validateStudent(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      studentValues(req.body),
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: "Student not found." });
    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found." });
    return res.json({ message: "Student deleted." });
  } catch (error) {
    return next(error);
  }
});

export default router;
