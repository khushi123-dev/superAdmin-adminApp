const { sendRenewalReminderEmail } = require('../utils/email');
const {  sendRenewalReminderSchema} = require('../middleware/validation');

const sendRenewalReminder = async (req, res) => {
  const { error } = sendRenewalReminderSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { to, userName, productName, renewalDate, renewalLink } = req.body;
  try {
    await sendRenewalReminderEmail(to, { userName, productName, renewalDate, renewalLink });
    res.status(200).json({ message: 'Renewal reminder sent!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send email.' });
  }
};

module.exports = { sendRenewalReminder };
