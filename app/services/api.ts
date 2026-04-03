import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// IMPORTANT: use your computer LAN IP, not localhost, on real device
// const API_URL = 'http://192.168.1.100:3000';

const API_URL = Constants.expoConfig?.extra?.backendUrl;

console.log('API_URL', API_URL);


const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export { API_URL };
export default api;