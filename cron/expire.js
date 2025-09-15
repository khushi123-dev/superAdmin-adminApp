const cron = require('node-cron');
const { Trial, Subscription } = require('../models');
const { Op } = require('sequelize');
const { sendRenewalReminderEmail } = require('../utils/email');

cron.schedule('0 * * * *', async () => { 
  const now = new Date();
  await Trial.update(
    { status: 'Expired' },
    {
      where: {
        status: 'Active',
        end_date: { [Op.lte]: now }
      }
    }
  );
  await Subscription.update(
    { is_active: false },
    {
      where: {
        is_active: true,
        end_date: { [Op.lte]: now }
      }
    }
  );
  const oneDayWindowStart = new Date(now.getTime() + 23.5 * 60 * 60 * 1000);
  const oneDayWindowEnd   = new Date(now.getTime() + 24.5 * 60 * 60 * 1000);
  const dayReminders = await Subscription.findAll({
    where: {
      is_active: true,
      end_date: {
        [Op.between]: [oneDayWindowStart, oneDayWindowEnd]
      }
    }
  });

  for (const sub of dayReminders) {
    await sendRenewalReminderEmail(sub.email, {
      userName: sub.user_name,
      productName: sub.product_name,
      renewalDate: sub.end_date,
      renewalLink: 'https://superAdmin.com/renew'
    });
  }

  const oneHourWindowStart = new Date(now.getTime() + 50 * 60 * 1000);
  const oneHourWindowEnd   = new Date(now.getTime() + 70 * 60 * 1000);

  const hourReminders = await Subscription.findAll({
    where: {
      is_active: true,
      end_date: {
        [Op.between]: [oneHourWindowStart, oneHourWindowEnd]
      }
    }
  });

  for (const sub of hourReminders) {
    await sendRenewalReminderEmail(sub.email, {
      userName: sub.user_name,
      productName: sub.product_name,
      renewalDate: sub.end_date,
      renewalLink: 'https://superAdmin.com/renew'
    });
  }

  console.log('Reminders checked and sent if needed.');
});
