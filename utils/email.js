const nodemailer = require("nodemailer");
require("dotenv").config();
const renewalReminderEmail = require('../emails/renewalReminder');
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOtpEmail = async (to, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Your OTP Code",
    text: `Your OTP is: ${otp}`,
  };
  await transporter.sendMail(mailOptions);
};

const sendRenewalReminderEmail = async (to, data) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Your Subscription Renewal Reminder",
    html: renewalReminderEmail(data),
  };
  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail, sendRenewalReminderEmail };
