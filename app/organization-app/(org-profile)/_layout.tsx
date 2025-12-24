import { Stack } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

export default function ProfileLayout() {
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
      <Stack.Screen name="org-prof-main" options={{ title: 'Profile' }} />
      <Stack.Screen name="(org-profile-settings-main)/org-prof-set-main" options={{ title: 'Settings' }} />
      <Stack.Screen name="(org-profile-settings-main)/org-profile-settings-sub/org-settings" options={{ title: 'Profile Settings' }} />
      <Stack.Screen name="(org-profile-settings-main)/org-information/org-info" options={{ title: 'Organization Info' }} />
      <Stack.Screen name="(org-profile-settings-main)/language/language-selection" options={{ title: 'Language' }} />
      <Stack.Screen name="(about)/about" options={{ title: 'About FLM' }} />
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