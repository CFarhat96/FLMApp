// app/_layout.tsx  ← REPLACE WITH THIS
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

export default function RootLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const lastActiveTime = useRef(Date.now());

  useEffect(() => {
    const checkSessionAndRedirect = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');

      // If not logged in → always go to login (fixes Not Found at root)
      if (isLoggedIn !== 'true') {
        if (pathname !== '/login' && pathname !== '/register' && pathname !== '/register-organization') {
          router.replace('/login');
        }
        return;
      }

      // Optional: if logged in and at root → redirect to user profile
      // (uncomment if you want auto-forward after login)
      // if (pathname === '/' || pathname === '') {
      //   router.replace('/user-app/(my-systems)');
      // }
    };

    checkSessionAndRedirect();

    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active') {
        const now = Date.now();
        const inactiveDuration = now - lastActiveTime.current;

        if (inactiveDuration > 120000) { // 2 minutes
          await AsyncStorage.setItem('isLoggedIn', 'false');
          if (pathname !== '/login' && pathname !== '/register' && pathname !== '/register-organization') {
            router.replace('/login');
          }
        }
      } else if (nextAppState.match(/inactive|background/)) {
        lastActiveTime.current = Date.now();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [pathname]);

  return (
    <>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Public / Auth routes */}
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="register-organization" />

        {/* Protected profile groups */}
        <Stack.Screen name="user-app" />
        <Stack.Screen name="organization-app" />
      </Stack>
    </>
  );
}