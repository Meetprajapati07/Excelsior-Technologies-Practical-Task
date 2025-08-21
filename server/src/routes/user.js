import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import { isAdult, isValidPassword, isValidEmail, isValidFullName, isValidPhoneNumber } from "../utils/validator.js";

const router = Router();

const uploadDir = path.join(process.cwd(), "src", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-').toLowerCase();
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});

 function fileFilter(req, file, cb) {
    const ok = ['image/jpeg', 'image/png', 'image/gif'].includes(file.mimetype);
    cb(null, ok ? true : new Error('Invalid file type. Only JPEG, PNG, and GIF are allowed.'));
  }

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', async (req, res) => {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "10", 10), 1), 100);
    const query = (req.query.q || "").trim();
    const filter = query ? { $or: [ { fullName: { $regex: query, $options: 'i' } } 
        , { email: { $regex: query, $options: 'i' } } ] } : {};
    const [data, total] = await Promise.all([
        User.find(filter).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }),
        User.countDocuments(filter)
    ]);
    res.json({
        data,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    });
});

   router.get("/exists", async (req, res) => {
    const { email, phone } = req.query;
    const [e, f] = await Promise.all([
       email ? User.exists({ email: String(email).toLowerCase().trim() }) : null,
       fullName ? User.exists({ fullName: String(fullName).trim() }) : null,

    ]);
    res.json({
        emailTaken: !!e,
        fullNameTaken: !!f
    });
});

   router.post('/', upload.single('avatar'), async (req, res) => {
    try {
        const { fullName,dob,gender,email,phone,password, confirmPassword } = req.body;

        if (!isValidFullName(fullName)) {
            return res.status(400).json({ error: "Invalid full name" });
        }
        if (!isAdult(dob)) {
            return res.status(400).json({ error: "You must be at least 18 years old" });
        }
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: "Invalid email address" });
        }
        if (!isValidPhoneNumber(phone)) {
            return res.status(400).json({ error: "Invalid phone number" });
        }
        if (!isValidPassword(password)) {
            return res.status(400).json({ error: "Password must be at least 8 characters long, contain at least one uppercase letter, one number, and one special character" });
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match" });
        }

        const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { fullName: fullName.trim() }] });
        if (existing) {
            return res.status(400).json({ error: "Email or full name already exists" });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const avatarUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const user = new User.create({
            fullName: fullName.trim(),
            dob : new Date(dob),
            gender,
            email: email.toLowerCase().trim(),
            phone: String(phone),
            password: passwordHash,
            avatar: avatarUrl
        });

        const { passwordHash: _, ...safe} = user.toObject();
        res.status(201).json({ message: "User registered successfully", user: safe });
    } catch (error) {
        if (req.file) {
            try {
                fs.unlinkSync(path.join(uploadDir, path.basename(req.file.path))); // Clean up uploaded file on error

            } catch {}
            }
            next(error)
        }
    });
    export default router;
