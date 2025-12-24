// app/user-app/(my-systems)/_layout.tsx
import { Stack } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

export default function MySystemsLayout() {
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
        headerBackVisible: false, // Hidden by default (for root and folders when not needed)
      }}
    >
      {/* Root: My Systems (matches index.tsx) */}
      <Stack.Screen
        name="index"  // ← Corrected: just "index" for index.tsx
        options={{
          title: 'My Systems / Devices',
          headerBackVisible: false,
        }}
      />

      {/* Dynamic Folder Screen (matches [folderId].tsx) */}
      <Stack.Screen
        name="[folderId]"  // ← Corrected: just "[folderId]"
        options={({ route }) => {
          const params = (route.params || {}) as { folderName?: string };
          return {
            title: params.folderName || 'Folder',
            headerBackVisible: true, // Back arrow in folders
          };
        }}
      />

      {/* Type Select Screen - Explicitly show back button */}
      <Stack.Screen
        name="(new-device-installation)/type-select"  // ← Corrected: group/file path without ././
        options={{
          title: 'Type',
          headerBackVisible: true, // ← This ensures the back arrow appears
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