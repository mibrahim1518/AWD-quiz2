import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patientName: { type: String, required: true },
    doctorId: { type: String, required: true },
    clinicId: { type: String, required: true },
    slot: { type: Date, required: true },
    reason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Appointment', appointmentSchema);
