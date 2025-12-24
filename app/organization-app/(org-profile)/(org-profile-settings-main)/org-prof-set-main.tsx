import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileSettingsMain() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(org-profile)/(org-profile-settings-main)/org-profile-settings-sub/org-settings')}>
        <Text style={styles.menuText}>Profile Settings</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(org-profile)/(org-profile-settings-main)/org-information/org-info')}>
        <Text style={styles.menuText}>Organization Info</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(org-profile)/(org-profile-settings-main)/language/language-selection')}>
        <Text style={styles.menuText}>Language</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  menuItem: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuText: {
    color: '#fff',
    fontSize: 18,
  },
  arrow: {
    color: '#aaa',
    fontSize: 24,
  },
});