import 'dotenv/config';

export default {
  expo: {
    extra: {
      backendUrl: process.env.VITE_BACKEND_URL,
    },
  },
};