import { Schema, model } from 'mongoose';

const UserSchema = new Schema({
  fullName: { type: String, required: true, trim: true, unique: true },
  dob: { type: Date, required: true },
  gender: { type: String, required: true, enum: ['male', 'female'] },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  avatarUrl: { type: String },
  
}
, {
  timestamps: true,
});

// UserSchema.index({ email: 1 });
// UserSchema.index({ fullName: 1 });

export const User = model('User', UserSchema);
