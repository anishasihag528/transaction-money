require("dotenv").config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend transaction" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name){
    const subject = "welcome to backend transaction!";
    const text = `Hello ${name},\n\nThank you for registring at backend ledger.
    we're excited to have you on board!\n\nThe Backend transaction Team`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at backend transction. We're excited to have you on board!</p><p>Best regards,<br>The Backend transaction Team</p>`;

    await sendEmail(userEmail, subject, text, html)
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Successful 💸";

  const text = `Hi ${name}, your transaction of ₹${amount} to ${toAccount} was successful.`;

  const html = `
    <h2>Transaction Successful</h2>
    <p>Hi <b>${name}</b>,</p>
    <p>Your transaction has been completed successfully.</p>
    <ul>
      <li><b>Amount:</b> ₹${amount}</li>
      <li><b>To:</b> ${toAccount}</li>
    </ul>
    <p>Thank you for using our service.</p>
  `;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failed ❌";

  const text = `Hi ${name}, your transaction of ₹${amount} to ${toAccount} has failed. Please try again.`;

  const html = `
    <h2>Transaction Failed</h2>
    <p>Hi <b>${name}</b>,</p>
    <p>Unfortunately, your transaction could not be completed.</p>
    <ul>
      <li><b>Amount:</b> ₹${amount}</li>
      <li><b>To:</b> ${toAccount}</li>
    </ul>
    <p>Please try again or contact support.</p>
  `;

  await sendEmail(userEmail, subject, text, html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail
};