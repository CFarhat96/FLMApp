// app/organization-app/(org-check-device)/org-check-device.tsx   (or index.tsx if that's your convention)
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import NfcManager, { Ndef, NfcEvents, NfcTech } from 'react-native-nfc-manager';

// Simulated missing devices pool – replace with real API/backend call
const MISSING_DEVICES = ['DEV-ABC123', 'DEV-XYZ789', 'DEV-456DEF'];

export default function CheckDevice() {
  const [isScanning, setIsScanning] = useState(false);
  const [isNfcReady, setIsNfcReady] = useState(false);
  const [detectedDeviceId, setDetectedDeviceId] = useState<string | null>(null);
  const [isMissing, setIsMissing] = useState<boolean | null>(null);

  // Modal states
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [incompatibleModalVisible, setIncompatibleModalVisible] = useState(false);

  // Ref for mock timer (typed as number | null for RN compatibility)
  const scanTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const initNfc = async () => {
      try {
        const supported = await NfcManager.isSupported();
        if (!supported) {
          setIncompatibleModalVisible(true);
          return;
        }

        await NfcManager.start();

        if (Platform.OS === 'android') {
          const enabled = await NfcManager.isEnabled();
          if (!enabled) {
            setErrorMessage('NFC is disabled. Please enable it in your device settings.');
            setErrorModalVisible(true);
          }
        }

        setIsNfcReady(true);
      } catch (ex) {
        console.warn('NFC init failed:', ex);
        setErrorMessage('Failed to initialize NFC.');
        setErrorModalVisible(true);
      }
    };

    initNfc();

    return () => {
      NfcManager.cancelTechnologyRequest().catch(() => {});
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const handleScanToggle = async () => {
    if (isScanning) {
      // Cancel scan and reset UI
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (ex) {
        console.warn('Cancel failed:', ex);
      }
      setIsScanning(false);
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
        scanTimerRef.current = null;
      }
      return;
    }

    if (!isNfcReady) {
      setErrorMessage('NFC is not ready yet.');
      setErrorModalVisible(true);
      return;
    }

    try {
      setDetectedDeviceId(null);
      setIsMissing(null);

      NfcManager.setEventListener(NfcEvents.DiscoverTag, async (tag: any) => {
        try {
          const ndefMessage = tag.ndefMessage;

          if (!ndefMessage || ndefMessage.length === 0) {
            throw new Error('No NDEF message found on tag');
          }

          const firstRecord = ndefMessage[0];

          if (
            (firstRecord.tnf as number) !== Ndef.TNF_WELL_KNOWN ||
            !Ndef.isType(firstRecord, Ndef.TNF_WELL_KNOWN, Ndef.RTD_TEXT)
          ) {
            throw new Error('No text record found');
          }

          const payload = firstRecord.payload;
          const languageCodeLength = payload[0];
          const textBytes = payload.slice(languageCodeLength + 1);
          const text = new TextDecoder().decode(new Uint8Array(textBytes));

          const deviceId = text.trim();

          if (!deviceId) {
            throw new Error('Empty device ID');
          }

          console.log('Detected Device ID from NFC:', deviceId);

          console.log('Handing over to Bluetooth for sustained connection...');
          // → Implement real Bluetooth handover here (e.g. with react-native-ble-plx)

          const isDeviceMissing = MISSING_DEVICES.includes(deviceId);

          setDetectedDeviceId(deviceId);
          setIsMissing(isDeviceMissing);

          Alert.alert(
            isDeviceMissing ? 'Missing Device Found!' : 'Device Found',
            `Device ID: ${deviceId}\nStatus: ${isDeviceMissing ? 'Reported Missing' : 'Not Reported Missing'}`,
            [{ text: 'OK', onPress: () => setIsScanning(false) }]
          );
        } catch (readError) {
          console.warn('Failed to read NDEF:', readError);
          setErrorMessage('Could not read device ID from tag.');
          setErrorModalVisible(true);
        } finally {
          setIsScanning(false);
          NfcManager.cancelTechnologyRequest().catch(() => {});
        }
      });

      await NfcManager.requestTechnology(NfcTech.Ndef);
      setIsScanning(true);

      // Mock device detection after 3 seconds (for review/testing)
      scanTimerRef.current = setTimeout(() => {
        if (isScanning) {
          console.log('Mock device detected (simulated tap)');
          const mockDeviceId = 'DEV-MOCK-001';
          const isMockMissing = true; // Force missing for demo

          setDetectedDeviceId(mockDeviceId);
          setIsMissing(isMockMissing);

          Alert.alert(
            'Missing Device Found! (Mock)',
            `Device ID: ${mockDeviceId}\nStatus: Reported Missing`,
            [{ text: 'OK', onPress: () => setIsScanning(false) }]
          );
        }
      }, 3000);
    } catch (ex) {
      console.warn('NFC scan error:', ex);
      setErrorMessage('Unable to start NFC scanning. Try again or check device settings.');
      setErrorModalVisible(true);
      setIsScanning(false);
    }
  };

  const resetScan = () => {
    setDetectedDeviceId(null);
    setIsMissing(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        {!detectedDeviceId ? (
          <>
            <TouchableOpacity
              style={[styles.scanButton, isScanning ? styles.scanButtonActive : styles.scanButtonInactive]}
              onPress={handleScanToggle}
              disabled={!isNfcReady}
            >
              <Text style={styles.scanButtonText}>
                {isScanning ? 'Scanning...' : 'Scan Device'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.subtitle}>
              {isScanning
                ? 'Now hold your phone to the device to check if it has been identified as missing'
                : 'Tap "Scan Device" and hold your phone near the device to check its status'}
            </Text>
          </>
        ) : (
          <>
            <View style={styles.topSection}>
              <TouchableOpacity
                style={[styles.scanButton, styles.scanButtonSmall]}
                onPress={() => {
                  resetScan();
                  handleScanToggle();
                }}
              >
                <Text style={styles.scanButtonTextSmall}>Scan Another</Text>
              </TouchableOpacity>

              <Text style={styles.subtitleSmall}>
                Device detected. Scan again if needed.
              </Text>
            </View>

            <View style={styles.resultContainer}>
              <Text style={styles.resultTitle}>
                {isMissing ? 'Missing Device' : 'Device Found'}
              </Text>
              <Text style={styles.resultId}>ID: {detectedDeviceId}</Text>
              <Text style={styles.resultStatus}>
                {isMissing
                  ? 'This device has been reported missing!'
                  : 'Not reported as missing'}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Error Modal */}
      <Modal
        visible={errorModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setErrorModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Error</Text>
            <Text style={styles.modalMessage}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setErrorModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Incompatible Device Modal */}
      <Modal
        visible={incompatibleModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIncompatibleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Incompatible Device</Text>
            <Text style={styles.modalMessage}>
              Your device does not support NFC. This feature is required for scanning devices.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setIncompatibleModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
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
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topSection: {
    position: 'absolute',
    top: 40,
    width: '100%',
    alignItems: 'center',
  },
  scanButton: {
    paddingVertical: 20,
    paddingHorizontal: 60,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  scanButtonSmall: {
    paddingVertical: 12,
    paddingHorizontal: 40,
  },
  scanButtonInactive: {
    backgroundColor: '#D40000',
  },
  scanButtonActive: {
    backgroundColor: '#8B0000',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scanButtonTextSmall: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  subtitleSmall: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 8,
  },
  resultContainer: {
    backgroundColor: '#222',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    width: '90%',
    marginTop: 100,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  resultId: {
    fontSize: 20,
    color: '#0f0',
    marginBottom: 16,
  },
  resultStatus: {
    fontSize: 18,
    color: '#ff4444',
    textAlign: 'center',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 30,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalMessage: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: '#D40000',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});