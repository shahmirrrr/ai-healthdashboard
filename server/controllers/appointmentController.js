const Appointment = require('../models/Appointment');
const { sendEmail } = require('../services/emailService');

const getAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    let query = { user: req.user._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ date: 1 });
    res.json({ appointments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

const createAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.create({ ...req.body, user: req.user._id });

    // Send confirmation email
    if (req.user.notifications?.email) {
      try {
        await sendEmail({
          to: req.user.email,
          subject: `Appointment Confirmed: Dr. ${appointment.doctorName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #8B5CF6;">✅ Appointment Confirmed!</h2>
              <p>Your appointment has been scheduled:</p>
              <ul>
                <li><strong>Doctor:</strong> ${appointment.doctorName}</li>
                <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
                <li><strong>Time:</strong> ${appointment.time}</li>
                <li><strong>Type:</strong> ${appointment.type}</li>
                ${appointment.clinic ? `<li><strong>Clinic:</strong> ${appointment.clinic}</li>` : ''}
              </ul>
              <p style="color: #6B7280;">Stay healthy! 💙</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Email send error:', emailError.message);
      }
    }

    res.status(201).json({ message: 'Appointment created!', appointment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create appointment' });
  }
};

const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment updated!', appointment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update appointment' });
  }
};

const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
};

module.exports = { getAppointments, createAppointment, updateAppointment, deleteAppointment };
