import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    console.log(`✅ Email sent to ${options.to}`);
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw new Error('Failed to send email');
  }
};

// Email Templates
export const emailTemplates = {
  welcome: (name: string) => `
    <h1>Welcome to Urban Rozgar, ${name}!</h1>
    <p>Thank you for registering. Your account has been created successfully.</p>
  `,
  
  bookingConfirmation: (bookingId: number, serviceName: string, date: string) => `
    <h1>Booking Confirmed!</h1>
    <p>Your booking #${bookingId} for ${serviceName} has been confirmed.</p>
    <p>Scheduled Date: ${date}</p>
  `,
  
  serviceApproved: (serviceName: string) => `
    <h1>Service Approved!</h1>
    <p>Your service "${serviceName}" has been approved and is now live.</p>
  `,
  
  serviceRejected: (serviceName: string, reason: string) => `
    <h1>Service Needs Attention</h1>
    <p>Your service "${serviceName}" was not approved.</p>
    <p>Reason: ${reason}</p>
  `,
};
