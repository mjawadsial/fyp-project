const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  // For development, use ethereal email (fake SMTP)
  // For production, use real SMTP service (Gmail, SendGrid, etc.)
  
  if (process.env.NODE_ENV === 'production' && process.env.EMAIL_HOST) {
    return nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  
  // Development mode - log emails to console
  return nodemailer.createTransporter({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: process.env.EMAIL_USER || 'test@ethereal.email',
      pass: process.env.EMAIL_PASS || 'test123'
    }
  });
};

// Send verification code email
const sendVerificationEmail = async (email, code, name) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Car Marketplace <noreply@carmarketplace.com>',
      to: email,
      subject: 'Email Verification Code - Car Marketplace',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #6ee7b7 0%, #34d399 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: #0f172a; margin: 0;">Car Marketplace</h1>
          </div>
          <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #1e293b;">Hi ${name},</h2>
            <p style="color: #475569; font-size: 16px; line-height: 1.6;">
              Thank you for signing up! To complete your registration, please use the following verification code:
            </p>
            <div style="background: white; border: 2px solid #6ee7b7; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #10b981; font-size: 36px; margin: 0; letter-spacing: 8px;">${code}</h1>
            </div>
            <p style="color: #64748b; font-size: 14px;">
              This code will expire in 10 minutes. If you didn't request this code, please ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="color: #94a3b8; font-size: 12px; text-align: center;">
              © 2024 Car Marketplace. All rights reserved.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    // In development, log the preview URL
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Verification email sent');
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
      console.log('Verification Code:', code);
    }

    return info;
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Car Marketplace <noreply@carmarketplace.com>',
      to: email,
      subject: 'Welcome to Car Marketplace!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #6ee7b7 0%, #34d399 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: #0f172a; margin: 0;">Welcome to Car Marketplace!</h1>
          </div>
          <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #1e293b;">Hi ${name},</h2>
            <p style="color: #475569; font-size: 16px; line-height: 1.6;">
              Welcome to Pakistan's most trusted used car marketplace! We're excited to have you on board.
            </p>
            <div style="margin: 30px 0;">
              <h3 style="color: #1e293b;">What you can do:</h3>
              <ul style="color: #475569; line-height: 2;">
                <li>Browse thousands of verified car listings</li>
                <li>Get AI-powered price estimates</li>
                <li>List your car for sale</li>
                <li>Connect with verified sellers</li>
              </ul>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="background: linear-gradient(135deg, #6ee7b7 0%, #34d399 100%); color: #0f172a; padding: 15px 30px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">
                Start Exploring
              </a>
            </div>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="color: #94a3b8; font-size: 12px; text-align: center;">
              © 2024 Car Marketplace. All rights reserved.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Welcome email sent');
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    }

    return info;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw error for welcome email - it's not critical
    return null;
  }
};

module.exports = {
  sendVerificationEmail,
  sendWelcomeEmail
};

