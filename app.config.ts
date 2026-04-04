import 'dotenv/config';

export default {
  expo: {
    name: 'Chat App',
    slug: 'chatapp',
    version: '1.0.0',
    orientation: 'portrait',
    android: {
      package: 'com.ragulsuresh13802.chatapp',
      adaptiveIcon: {
        backgroundColor: '#6C63FF',
      },
    },
    ios: {
      bundleIdentifier: 'com.ragulsuresh13802.chatapp',
    },
    extra: {
      backendUrl: process.env.VITE_BACKEND_URL,
      eas: {
        projectId: '2fa9c779-adfa-45eb-913f-75ece3134746',
      },
    },
  },
};