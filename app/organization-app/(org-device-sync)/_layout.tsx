// app/organization-app/(org-device-sync)/_layout.tsx
import { Stack } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

function DeviceSyncLayout() {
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
        headerBackVisible: false, // Hidden by default on root
      }}
    >
      {/* Root screen: scan.tsx (the sync/scan page) */}
      <Stack.Screen name="scan" options={{ title: 'Device Sync' }} />

      {/* Detail screen */}
      <Stack.Screen
        name="detail"
        options={{
          title: 'Device Details',
          headerBackVisible: true, // Show back arrow when in detail
        }}
      />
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

export default DeviceSyncLayout;  // ← This line is REQUIRED (default export)