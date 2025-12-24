import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const MOCK_DEVICES = [
  { id: '00:11:22:33:44:55', name: 'FLM Light - Bedroom' },
  { id: 'AA:BB:CC:DD:EE:FF', name: 'FLM Light - Kitchen' },
  { id: '11:22:33:44:55:66', name: 'FLM Light - Living Room' },
];

export default function Scan() {
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);
  const [pairedLights, setPairedLights] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [pairModalVisible, setPairModalVisible] = useState(false);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const router = useRouter();

  // Load paired lights on mount
  useEffect(() => {
    const loadPairedLights = async () => {
      try {
        const stored = await AsyncStorage.getItem('pairedLights');
        const paired = stored ? JSON.parse(stored) : [];
        setPairedLights(paired);
      } catch (e) {
        console.error(e);
      }
    };
    loadPairedLights();
  }, []);

  const toggleScan = async () => {
    if (scanning) {
      setScanning(false);
      setDevices([]);
    } else {
      setScanning(true);
      setDevices([]);

      // Re-load paired lights every time Sync is pressed
      try {
        const stored = await AsyncStorage.getItem('pairedLights');
        const paired = stored ? JSON.parse(stored) : [];
        setPairedLights(paired);
      } catch (e) {
        console.error(e);
      }

      // Filter out already paired devices
      const availableDevices = MOCK_DEVICES.filter(
        (mock) => !pairedLights.some((paired) => paired.id === mock.id)
      );

      // Simulate scanning delay
      setTimeout(() => {
        setDevices(availableDevices);
      }, 3000);
    }
  };

  const openPairModal = (device: any) => {
    setSelectedDevice(device);
    setPairModalVisible(true);
  };

  const confirmPair = () => {
    setPairModalVisible(false);
    setNewName(selectedDevice.name);
    setRenameModalVisible(true);
  };

  const saveDevice = async (useCustomName: boolean) => {
    const nameToSave = useCustomName ? newName.trim() : selectedDevice.name;
    if (useCustomName && !nameToSave) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    const deviceToSave = { id: selectedDevice.id, name: nameToSave };

    try {
      const existing = await AsyncStorage.getItem('pairedLights');
      const paired = existing ? JSON.parse(existing) : [];
      paired.push(deviceToSave);
      await AsyncStorage.setItem('pairedLights', JSON.stringify(paired));

      // Update local state
      setPairedLights(paired);
    } catch (e) {
      console.error(e);
    }

    // Remove from current scan list
    setDevices(prev => prev.filter(d => d.id !== selectedDevice.id));

    setRenameModalVisible(false);
    setPairModalVisible(false);
    setSelectedDevice(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>
        Tap "Sync" to search for nearby devices
      </Text>

      <TouchableOpacity
        style={[styles.syncButton, scanning && styles.syncButtonActive]}
        onPress={toggleScan}
      >
        <Image
          source={require('@/assets/images/sync-icon.png')}
          style={styles.syncIcon}
          resizeMode="contain"
        />
        <Text style={styles.syncButtonText}>
          {scanning ? 'Stop Sync' : 'Sync'}
        </Text>
      </TouchableOpacity>

      {devices.length > 0 ? (
        <FlatList
          data={devices}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.deviceItem} onPress={() => openPairModal(item)}>
              <Text style={styles.deviceName}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Image
            source={require('@/assets/images/search-icon1.png')}
            style={styles.searchIconImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>No Devices Found</Text>

          <Text style={styles.instructionsBelow}>
            Make sure your device Bluetooth is enabled. Then, push "Sync" and if your device is touch to connect (NFC) capable, simply touch it to the device you want to connect with. If your device does not have NFC, simply put the device into pairing mode manually and continue Syncing.
          </Text>
        </View>
      )}

      {/* Pair Confirmation Modal */}
      <Modal visible={pairModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pair Device</Text>
            <Text style={styles.modalText}>
              Pair {selectedDevice?.name}?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButtonCancel} onPress={() => setPairModalVisible(false)}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonPair} onPress={confirmPair}>
                <Text style={styles.modalButtonTextBold}>Pair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rename Modal */}
      <Modal visible={renameModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rename Device</Text>
            <TextInput
              style={styles.renameInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Enter custom name"
              placeholderTextColor="#aaa"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButtonCancel} onPress={() => saveDevice(false)}>
                <Text style={styles.modalButtonText}>Add Without Renaming</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonPair} onPress={() => saveDevice(true)}>
                <Text style={styles.modalButtonTextBold}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  syncButton: {
    backgroundColor: '#D40000',
    paddingVertical: 18,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 60,
  },
  syncButtonActive: {
    backgroundColor: '#A00000',
  },
  syncIcon: {
    width: 30,
    height: 30,
    marginRight: 12,
    tintColor: '#fff',
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchIconImage: {
    width: 80,
    height: 80,
    tintColor: '#444',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  instructionsBelow: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  deviceItem: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
  },
  deviceName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  modalText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButtonCancel: {
    backgroundColor: '#333',
    padding: 12,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalButtonPair: {
    backgroundColor: '#D40000',
    padding: 12,
    borderRadius: 25,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  modalButtonTextBold: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  renameInput: {
    backgroundColor: '#222',
    color: '#fff',
    width: '100%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 30,
    fontSize: 16,
  },
});