import dotenv from 'dotenv';

dotenv.config({
  path: ['.env.local', '.env'],
  quiet: true
});

export default {
  auth: {
    googleLogin: {
      email: process.env.GOOGLE_EMAIL ?? '',
      password: process.env.GOOGLE_EMAIL_PASSWORD ?? ''
    }
  },
  screenshotsPath: './screenshots'
};
