import express from 'express';
import Appointment from '../models/Appointment.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all appointments for authenticated user
router.get('/', protect, async (req, res) => {
  try {
    const appts = await Appointment.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(appts);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create appointment
router.post('/', protect, async (req, res) => {
  try {
    const { patientName, doctorId, clinicId, slot, reason } = req.body;
    if (!patientName || !doctorId || !clinicId || !slot) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const appt = await Appointment.create({
      user: req.user._id,
      patientName,
      doctorId,
      clinicId,
      slot,
      reason,
    });

    res.status(201).json(appt);
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single appointment
router.get('/:id', protect, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt || appt.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(appt);
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment
router.put('/:id', protect, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt || appt.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const { patientName, doctorId, clinicId, slot, reason } = req.body;
    appt.patientName = patientName ?? appt.patientName;
    appt.doctorId = doctorId ?? appt.doctorId;
    appt.clinicId = clinicId ?? appt.clinicId;
    appt.slot = slot ?? appt.slot;
    appt.reason = reason ?? appt.reason;

    await appt.save();
    res.json(appt);
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete appointment
router.delete('/:id', protect, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt || appt.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    await appt.remove();
    res.json({ message: 'Appointment deleted' });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
