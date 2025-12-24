import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TypeSelect() {
  const router = useRouter();

  const handleIndividualDevice = () => {
    // Navigate to individual device scanning (replace with actual path later)
    router.push('/scan');
  };

  const handleInstallation = () => {
    // Navigate to installation flow (placeholder for future page)
    Alert.alert('Installation', 'Installation flow coming soon!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Type</Text>

      <TouchableOpacity style={styles.optionButton} onPress={handleIndividualDevice}>
        <Text style={styles.optionText}>Individual Device</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.optionButton} onPress={handleInstallation}>
        <Text style={styles.optionText}>Installation</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 60,
  },
  optionButton: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
  },
  optionText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});