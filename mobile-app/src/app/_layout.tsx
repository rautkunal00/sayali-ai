import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { SocketProvider } from '../contexts/SocketContext';
import { WS_URL } from '../utils/config';

export default function RootLayout() {
  return (
    <AuthProvider>
      <SocketProvider wsUrl={WS_URL}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#1a1a2e' },
            headerTintColor: '#fff',
            contentStyle: { backgroundColor: '#1a1a2e' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ title: 'Login' }} />
          <Stack.Screen name="register" options={{ title: 'Register' }} />
          <Stack.Screen name="create-task" options={{ title: 'Create Task' }} />
        </Stack>
      </SocketProvider>
    </AuthProvider>
  );
}