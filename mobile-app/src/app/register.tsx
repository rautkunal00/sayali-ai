import { router } from 'expo-router';
import { useEffect } from 'react';

export default function RegisterScreen() {
  useEffect(() => {
    router.replace('/login?mode=register');
  }, []);

  return null;
}