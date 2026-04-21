const cron = require('node-cron');
const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { sendMedicationReminder, sendAppointmentReminder } = require('./emailService');

const startReminderCron = () => {
  // Run every hour to check medication reminders
  cron.schedule('0 * * * *', async () => {
    console.log('⏰ Running medication reminder check...');
    try {
      const now = new Date();
      const currentHour = now.getHours().toString().padStart(2, '0');
      const currentMinute = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      const medications = await Medication.find({
        isActive: true,
        reminderEnabled: true,
        times: { $in: [currentTime] }
      });

      for (const med of medications) {
        const user = await User.findById(med.user);
        if (user?.notifications?.medicationReminders && user?.notifications?.email) {
          await sendMedicationReminder(user, med);
        }
      }
    } catch (error) {
      console.error('Medication reminder error:', error.message);
    }
  });

  // Run daily at 9 AM to check appointment reminders
  cron.schedule('0 9 * * *', async () => {
    console.log('📅 Running appointment reminder check...');
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);

      const appointments = await Appointment.find({
        status: 'upcoming',
        date: { $gte: tomorrow, $lt: dayAfter },
        reminderSent: false
      });

      for (const appt of appointments) {
        const user = await User.findById(appt.user);
        if (user?.notifications?.appointmentReminders && user?.notifications?.email) {
          await sendAppointmentReminder(user, appt);
          appt.reminderSent = true;
          await appt.save();
        }
      }
    } catch (error) {
      console.error('Appointment reminder error:', error.message);
    }
  });

  console.log('✅ Reminder cron jobs started');
};

module.exports = { startReminderCron };
