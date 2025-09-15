function renewalReminderEmail({ userName, productName, renewalDate, renewalLink }) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Renewal Reminder</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body { background-color: #f4f4f4; margin: 0; padding: 0; font-family: Arial, sans-serif; }
      .container { max-width: 500px; margin: 40px auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 32px 24px; }
      .header { text-align: center; padding-bottom: 20px; border-bottom: 1px solid #eee; }
      .header img { width: 60px; margin-bottom: 10px; }
      .title { font-size: 24px; color: #2d3748; margin: 0; }
      .content { padding: 24px 0; color: #444; font-size: 16px; line-height: 1.6; }
      .cta-button { display: inline-block; background: #1a73e8; color: #fff !important; text-decoration: none; padding: 12px 28px; border-radius: 4px; font-weight: bold; font-size: 16px; margin-top: 24px; transition: background 0.2s; }
      .cta-button:hover { background: #155ab6; }
      .footer { margin-top: 32px; text-align: center; color: #888; font-size: 13px; }
      @media (max-width: 600px) {
        .container { padding: 18px 8px; }
        .title { font-size: 20px; }
        .content { font-size: 15px; }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <img src="https://cdn-icons-png.flaticon.com/512/190/190411.png" alt="Reminder Icon">
        <h1 class="title">Renewal Reminder</h1>
      </div>
      <div class="content">
        <p>Hi <strong>${userName}</strong>,</p>
        <p>
          This is a friendly reminder that your subscription for <strong>${productName}</strong> will expire on <strong>${renewalDate}</strong>.
        </p>
        <p>
          To continue enjoying uninterrupted service, please renew your subscription before the expiry date.
        </p>
        <a href="${renewalLink}" class="cta-button">Renew Now</a>
      </div>
      <div class="footer">
        If you have already renewed, please ignore this message.<br>
        &copy; 2025 superAdmin
      </div>
    </div>
  </body>
  </html>
  `;
}
module.exports = renewalReminderEmail;
