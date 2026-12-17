import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    usuario: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    rol: { type: String, enum: ['usuario', 'admin'], default: 'usuario' },
    estado: {
      type: String,
      enum: ['pendiente', 'aprobado', 'suspendido'],
      default: 'pendiente',
    },
  },
  { timestamps: true },
);
export const User = mongoose.model('User', schema);
const sessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export const Session = mongoose.model('Session', sessionSchema);
