import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';

export default function Detail() {
  const { id } = useLocalSearchParams();
  const [name, setName] = useState('');
  const [batteryMode, setBatteryMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setName('Mock Light');
    setBatteryMode(true);
  }, []);

  const saveName = async () => {
    Alert.alert('Name saved!', `New name: ${name}`);
  };

  const toggleBattery = () => {
    setBatteryMode(!batteryMode);
    Alert.alert('Battery mode updated', batteryMode ? 'Disabled' : 'Enabled');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Light Settings ({(id as string)?.slice(0, 8)}...)</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter light name" />
      <Button title="Save Name" onPress={saveName} />
      <Text style={{ marginTop: 20 }}>Battery Enhancement Mode: {batteryMode ? 'Enabled' : 'Disabled'}</Text>
      <Button title={batteryMode ? 'Disable' : 'Enable'} onPress={toggleBattery} />
      <Button title="Back" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginVertical: 10 },
});