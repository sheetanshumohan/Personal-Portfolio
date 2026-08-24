import { v2 as cloudinary } from 'cloudinary';
import { config } from './env.js';

const isCloudinaryConfigured = () => {
  return (
    config.cloudinary.cloudName &&
    config.cloudinary.cloudName !== 'placeholder' &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiKey !== 'placeholder' &&
    config.cloudinary.apiSecret &&
    config.cloudinary.apiSecret !== 'placeholder'
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
  console.log(`[Cloudinary] Initialized with cloud: ${config.cloudinary.cloudName}`);
} else {
  console.log('[Cloudinary] Running in local/dev mock mode (placeholder credentials detected)');
}

export { cloudinary, isCloudinaryConfigured };
