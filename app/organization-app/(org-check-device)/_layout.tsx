// app/user-app/(check-device)/_layout.tsx
import { Stack } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

export default function CheckDeviceLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#000' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontSize: 24, fontWeight: 'bold' },
        headerRight: () => (
          <Image
            source={require('@/assets/images/flm-logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        ),
      }}
    >
      <Stack.Screen name="org-check-device" options={{ title: 'Check Device' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerLogo: {
    width: 80,
    height: 80,
    marginRight: 15,
  },
});