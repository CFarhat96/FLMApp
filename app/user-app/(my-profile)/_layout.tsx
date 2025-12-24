// app/user-app/(my-profile)/_layout.tsx
import { Stack } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

export default function MyProfileLayout() {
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
      {/* Root/main profile screen (matches prof-main.tsx) */}
      <Stack.Screen name="prof-main" options={{ title: 'Profile' }} />

      {/* Main settings entry (matches (profile-settings-main)/prof-set-main.tsx) */}
      <Stack.Screen name="(profile-settings-main)/prof-set-main" options={{ title: 'Settings' }} />

      {/* Profile Settings sub-page */}
      <Stack.Screen
        name="(profile-settings-main)/profile-settings-sub/user-settings"
        options={{ title: 'Profile Settings' }}
      />

      {/* Personal Info */}
      <Stack.Screen
        name="(profile-settings-main)/personal-information/personal-info"
        options={{ title: 'Personal Info' }}
      />

      {/* Link Profiles */}
      <Stack.Screen
        name="(profile-settings-main)/link-profiles/profile-link"
        options={{ title: 'Link Profile' }}
      />

      {/* Language Selection */}
      <Stack.Screen
        name="(profile-settings-main)/language/language-selection"
        options={{ title: 'Language' }}
      />

      {/* About */}
      <Stack.Screen name="(about)/about" options={{ title: 'About FLM' }} />

      {/* Help & Support */}
      <Stack.Screen name="(help-support)/help-support" options={{ title: 'Help & Support' }} />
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