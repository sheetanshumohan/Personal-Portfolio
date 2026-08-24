import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/portfolio_db',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_jwt_kush_agarwal_secure_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'portfolio_admin_token',
  admin: {
    name: process.env.ADMIN_NAME || 'Kush Agarwal',
    email: process.env.ADMIN_EMAIL || 'kushagarwal882@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@Portfolio2026',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || `"Kush Agarwal Portfolio" <${process.env.SMTP_USER || 'notifications@kushagarwal.dev'}>`,
    receiver: process.env.CONTACT_EMAIL_RECEIVER || process.env.ADMIN_EMAIL || 'kushagarwal882@gmail.com',
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.RESEND_FROM || process.env.EMAIL_FROM || 'Kush Agarwal Portfolio <onboarding@resend.dev>',
    receiver: process.env.CONTACT_EMAIL_RECEIVER || process.env.ADMIN_EMAIL || 'kushagarwal882@gmail.com',
  },
};
