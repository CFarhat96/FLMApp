import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState, Image, StyleSheet } from 'react-native';

export default function UserLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const lastActiveTime = useRef(Date.now());

  useEffect(() => {
    const checkSession = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      if (isLoggedIn !== 'true') {
        if (
          !pathname.startsWith('/user-app') &&
          pathname !== '/login' &&
          pathname !== '/register' &&
          pathname !== '/register-organization'
        ) {
          router.replace('/login');
        }
      }
    };

    checkSession();

    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active') {
        const now = Date.now();
        const inactiveDuration = now - lastActiveTime.current;

        if (inactiveDuration > 120000) {
          await AsyncStorage.setItem('isLoggedIn', 'false');
          if (!pathname.startsWith('/user-app')) {
            router.replace('/login');
          }
        }
      } else if (nextAppState.match(/inactive|background/)) {
        lastActiveTime.current = Date.now();
      }
    });

    return () => subscription.remove();
  }, [pathname]);

  return (
    <>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <Tabs
        initialRouteName="(org-systems)"
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: '#FF0000',
          tabBarInactiveTintColor: '#aaa',
          tabBarLabelStyle: { fontSize: 12 },
        }}
      >
        <Tabs.Screen
          name="(org-check-device)"
          options={{
            tabBarLabel: 'Check Device',
            tabBarIcon: ({ focused }) => (
              <Image
                source={require('@/assets/images/flm-logo.png')}
                style={[
                  styles.checkDeviceIcon,
                  { tintColor: focused ? '#ad4646' : '#aaa' },
                ]}
                resizeMode="contain"
              />
            ),
          }}
        />

        <Tabs.Screen
          name="(org-systems)"
          options={{
            tabBarLabel: 'My Systems',
            tabBarIcon: ({ focused }) => (
              <Image
                source={require('@/assets/images/flm-logo.png')}
                style={[
                  styles.mySystemsIcon,
                  { tintColor: focused ? '#FF0000' : '#aaa' },
                ]}
                resizeMode="contain"
              />
            ),
          }}
        />

        <Tabs.Screen
          name="(org-profile)"
          options={{
            tabBarLabel: 'Profile',
            tabBarIcon: ({ focused }) => (
              <Image
                source={require('@/assets/images/profile-icon.png')}
                style={[
                  styles.profileIcon,
                  { tintColor: focused ? '#FF0000' : '#aaa' },
                ]}
                resizeMode="contain"
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#000',
    borderTopWidth: 0,
    height: 115,
    paddingBottom: 30,
    paddingTop: 10,
  },
  checkDeviceIcon: {
    width: 34,
    height: 34,
  },
  mySystemsIcon: {
    width: 34,
    height: 34,
  },
  profileIcon: {
    width: 25,
    height: 25,
  },
});