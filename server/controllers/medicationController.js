const Medication = require('../models/Medication');

const getMedications = async (req, res) => {
  try {
    const { isActive } = req.query;
    let query = { user: req.user._id };
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const medications = await Medication.find(query).sort({ createdAt: -1 });
    res.json({ medications });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medications' });
  }
};

const createMedication = async (req, res) => {
  try {
    const medication = await Medication.create({ ...req.body, user: req.user._id });
    res.status(201).json({ message: 'Medication added!', medication });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add medication' });
  }
};

const updateMedication = async (req, res) => {
  try {
    const medication = await Medication.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!medication) return res.status(404).json({ error: 'Medication not found' });
    res.json({ message: 'Medication updated!', medication });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update medication' });
  }
};

const logMedicationTaken = async (req, res) => {
  try {
    const { taken, skippedReason, notes } = req.body;
    const medication = await Medication.findOne({ _id: req.params.id, user: req.user._id });
    if (!medication) return res.status(404).json({ error: 'Medication not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already logged today
    const existingLog = medication.logs.find(l => {
      const logDate = new Date(l.date);
      logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    });

    if (existingLog) {
      existingLog.taken = taken;
      existingLog.takenAt = taken ? new Date() : null;
      existingLog.skippedReason = skippedReason;
      existingLog.notes = notes;
    } else {
      medication.logs.push({
        date: new Date(),
        taken,
        takenAt: taken ? new Date() : null,
        skippedReason,
        notes
      });
    }

    // Update streak
    if (taken) {
      medication.streak = (medication.streak || 0) + 1;
    } else {
      medication.streak = 0;
    }

    await medication.save();
    res.json({ message: taken ? 'Medication marked as taken! 💊' : 'Medication skipped logged', medication });
  } catch (error) {
    res.status(500).json({ error: 'Failed to log medication' });
  }
};

const deleteMedication = async (req, res) => {
  try {
    const medication = await Medication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!medication) return res.status(404).json({ error: 'Medication not found' });
    res.json({ message: 'Medication deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete medication' });
  }
};

module.exports = { getMedications, createMedication, updateMedication, logMedicationTaken, deleteMedication };
