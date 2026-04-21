const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('📧 Email not configured - skipping email send');
    return;
  }

  try {
    const info = await getTransporter().sendMail({
      from: `"AI Health Dashboard 🏥" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    });
    console.log('✅ Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email send failed:', error.message);
    throw error;
  }
};

const sendMedicationReminder = async (user, medication) => {
  await sendEmail({
    to: user.email,
    subject: `💊 Medication Reminder: ${medication.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2px; border-radius: 12px;">
        <div style="background: white; border-radius: 10px; padding: 30px;">
          <h2 style="color: #8B5CF6;">💊 Time for Your Medication!</h2>
          <p>Hi ${user.name},</p>
          <p>This is a reminder to take:</p>
          <div style="background: #F3F4F6; border-left: 4px solid #8B5CF6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin: 0; color: #1F2937;">${medication.name}</h3>
            <p style="margin: 5px 0; color: #6B7280;">Dosage: ${medication.dosage} ${medication.unit}</p>
            <p style="margin: 5px 0; color: #6B7280;">Instructions: ${medication.instructions || 'As prescribed'}</p>
          </div>
          <p>Stay on track with your health goals! 💙</p>
          <p style="color: #6B7280; font-size: 12px;">You can manage your reminders in the AI Health Dashboard app.</p>
        </div>
      </div>
    `
  });
};

const sendAppointmentReminder = async (user, appointment) => {
  const appointmentDate = new Date(appointment.date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  await sendEmail({
    to: user.email,
    subject: `📅 Appointment Reminder: Dr. ${appointment.doctorName} - ${appointmentDate}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3B82F6;">📅 Appointment Reminder</h2>
        <p>Hi ${user.name},</p>
        <p>You have an upcoming appointment:</p>
        <ul>
          <li><strong>Doctor:</strong> ${appointment.doctorName}</li>
          <li><strong>Date:</strong> ${appointmentDate}</li>
          <li><strong>Time:</strong> ${appointment.time}</li>
          <li><strong>Type:</strong> ${appointment.type}</li>
          ${appointment.clinic ? `<li><strong>Location:</strong> ${appointment.clinic}</li>` : ''}
          ${appointment.reason ? `<li><strong>Reason:</strong> ${appointment.reason}</li>` : ''}
        </ul>
        <p>Stay healthy! 💙</p>
      </div>
    `
  });
};

module.exports = { sendEmail, sendMedicationReminder, sendAppointmentReminder };
