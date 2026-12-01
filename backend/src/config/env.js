const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5005),
  appName: process.env.APP_NAME || 'TechX ProjectHub',
  appUrl: process.env.APP_URL || 'http://localhost:5175',
  apiUrl: process.env.API_URL || 'http://localhost:5005',
  timezone: process.env.TIMEZONE || 'Asia/Kolkata',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5175,http://127.0.0.1:5175')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'techx_projecthub',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    dialect: process.env.DB_DIALECT || 'mysql',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev_only_access_secret_change_in_production_64chars_min',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_only_refresh_secret_change_in_production_64chars_min',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    downloadSecret: process.env.DOWNLOAD_TOKEN_SECRET || 'dev_only_download_secret_change_in_production',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    isConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  },
  storage: {
    driver: process.env.STORAGE_DRIVER || 'local',
    localUploadDir: path.resolve(__dirname, '../../', process.env.LOCAL_UPLOAD_DIR || '../uploads'),
    awsRegion: process.env.AWS_REGION || 'ap-south-1',
    awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    awsS3Bucket: process.env.AWS_S3_BUCKET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    fromName: process.env.SMTP_FROM_NAME || 'TechX ProjectHub',
    fromEmail: process.env.SMTP_FROM_EMAIL || 'noreply@techxprojecthub.in',
    isConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
  },
  whatsapp: {
    enabled: process.env.WHATSAPP_ENABLED === 'true',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
  },
  cookies: {
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
  },
};

module.exports = env;
