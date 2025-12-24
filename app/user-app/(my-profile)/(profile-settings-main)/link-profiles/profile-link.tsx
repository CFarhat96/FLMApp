import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ProfileLink() {
  const router = useRouter();

  // States for Link Profile modal
  const [linkModalVisible, setLinkModalVisible] = useState(false);
  const [manualProfileId, setManualProfileId] = useState('');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  // States for linked profiles list and detail/unlink modals
  const [linkedProfiles, setLinkedProfiles] = useState<{ id: string; name: string }[]>([]);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<{ id: string; name: string } | null>(null);
  const [confirmUnlinkModalVisible, setConfirmUnlinkModalVisible] = useState(false);

  // Profile details state (loaded when detail modal opens)
  const [profileDetails, setProfileDetails] = useState<{
    address?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    primaryPhone?: string;
    primaryEmail?: string;
  }>({});

  // Load linked profiles on mount
  useEffect(() => {
    const loadLinkedProfiles = async () => {
      try {
        const saved = await AsyncStorage.getItem('linkedOrganizations');
        if (saved) {
          setLinkedProfiles(JSON.parse(saved));
        }
      } catch (e) {
        console.error('Error loading linked profiles:', e);
      }
    };
    loadLinkedProfiles();
  }, []);

  // Load details when a profile is selected
  useEffect(() => {
    const loadProfileDetails = async () => {
      if (!selectedProfile) return;
      try {
        const prefix = `org_${selectedProfile.id}_`;
        const address = await AsyncStorage.getItem(prefix + 'Address');
        const addressLine2 = await AsyncStorage.getItem(prefix + 'AddressLine2');
        const city = await AsyncStorage.getItem(prefix + 'City');
        const state = await AsyncStorage.getItem(prefix + 'State');
        const zipCode = await AsyncStorage.getItem(prefix + 'ZipCode');
        const country = await AsyncStorage.getItem(prefix + 'Country');
        const primaryPhone = await AsyncStorage.getItem(prefix + 'PrimaryPhone');
        const primaryEmail = await AsyncStorage.getItem(prefix + 'PrimaryEmail');

        setProfileDetails({
          address: address || undefined,
          addressLine2: addressLine2 || undefined,
          city: city || undefined,
          state: state || undefined,
          zipCode: zipCode || undefined,
          country: country || undefined,
          primaryPhone: primaryPhone || undefined,
          primaryEmail: primaryEmail || undefined,
        });
      } catch (e) {
        console.error('Error loading profile details:', e);
      }
    };
    loadProfileDetails();
  }, [selectedProfile]);

  // Request camera permission when modal opens
  useEffect(() => {
    if (linkModalVisible && !permission) {
      requestPermission();
    }
  }, [linkModalVisible]);

  // Handle successful QR scan
  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    setScanned(true);
    Alert.alert('QR Scanned', `Profile ID: ${data}`, [
      {
        text: 'OK',
        onPress: async () => {
          console.log('Linked Profile ID:', data);

          // Add to linked profiles list
          const newProfile = { id: data, name: 'Linked Profile' }; // Replace name with real org name if available
          const updated = [...linkedProfiles, newProfile];
          await AsyncStorage.setItem('linkedOrganizations', JSON.stringify(updated));
          setLinkedProfiles(updated);

          // Close modal and stay on page
          setLinkModalVisible(false);
          setScanned(false);
        },
      },
    ]);
  };

  // Handle manual Profile ID submission
  const handleManualLink = () => {
    if (!manualProfileId.trim()) {
      Alert.alert('Error', 'Please enter a Profile ID');
      return;
    }
    Alert.alert('Manual Link', `Profile ID: ${manualProfileId}`, [
      {
        text: 'OK',
        onPress: async () => {
          console.log('Linked Manual Profile ID:', manualProfileId);

          // Add to linked profiles list
          const newProfile = { id: manualProfileId, name: 'Manual Linked Profile' };
          const updated = [...linkedProfiles, newProfile];
          await AsyncStorage.setItem('linkedOrganizations', JSON.stringify(updated));
          setLinkedProfiles(updated);

          // Clear input and close modal, stay on page
          setManualProfileId('');
          setLinkModalVisible(false);
        },
      },
    ]);
  };

  // Open detail modal for selected profile
  const openDetailModal = (profile: { id: string; name: string }) => {
    setSelectedProfile(profile);
    setDetailModalVisible(true);
  };

  // Handle unlink confirmation
  const confirmUnlink = async () => {
    if (!selectedProfile) return;

    try {
      // Remove the selected profile from the array
      const updated = linkedProfiles.filter((p) => p.id !== selectedProfile.id);
      await AsyncStorage.setItem('linkedOrganizations', JSON.stringify(updated));
      setLinkedProfiles(updated);

      // Close both modals
      setDetailModalVisible(false);
      setConfirmUnlinkModalVisible(false);
      setSelectedProfile(null);
    } catch (e) {
      console.error('Error unlinking profile:', e);
      Alert.alert('Error', 'Failed to unlink profile.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Main Button to Open Link Modal */}
      <TouchableOpacity
        style={styles.mainLinkButton}
        onPress={() => setLinkModalVisible(true)}
      >
        <Text style={styles.mainLinkButtonText}>Link Profile</Text>
      </TouchableOpacity>

      {/* Linked Profiles Section */}
      <View style={styles.linkedSection}>
        <Text style={styles.linkedTitle}>Linked Profiles</Text>
        {linkedProfiles.length > 0 ? (
          <ScrollView style={styles.linkedList}>
            {linkedProfiles.map((profile) => (
              <TouchableOpacity
                key={profile.id}
                style={styles.linkedItem}
                onPress={() => openDetailModal(profile)}
              >
                <Text style={styles.linkedItemText}>{profile.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.noLinkedText}>No linked profiles yet</Text>
        )}
      </View>

      {/* Link Profile Modal */}
      <Modal
        visible={linkModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setLinkModalVisible(false);
          setScanned(false);
          setManualProfileId('');
        }}
      >
        <View style={styles.linkModalOverlay}>
          <View style={styles.linkModalContent}>
            <Text style={styles.linkModalTitle}>Link Profile</Text>

            {permission ? (
              permission.granted ? (
                !scanned ? (
                  <CameraView
                    style={styles.scanner}
                    facing="back"
                    barcodeScannerSettings={{
                      barcodeTypes: ['qr'],
                    }}
                    onBarcodeScanned={handleBarCodeScanned}
                  />
                ) : (
                  <Text style={styles.scanResult}>Scanned! Processing...</Text>
                )
              ) : (
                <View style={{ alignItems: 'center', marginVertical: 20 }}>
                  <Text style={styles.permissionText}>
                    Camera access is required to scan QR codes.
                  </Text>
                  <Text style={[styles.permissionText, { fontSize: 14, marginTop: 8 }]}>
                    {permission.canAskAgain
                      ? "Please allow access when prompted."
                      : "Permission was denied. Please enable it in your device Settings > Apps > YourApp > Permissions > Camera."}
                  </Text>
                  <TouchableOpacity
                    style={styles.permissionButton}
                    onPress={() => {
                      if (permission.canAskAgain) {
                        requestPermission();
                      } else {
                        import('react-native').then(({ Linking }) => {
                          Linking.openSettings();
                        });
                      }
                    }}
                  >
                    <Text style={styles.permissionButtonText}>
                      {permission.canAskAgain ? 'Grant Camera Permission' : 'Open Settings'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )
            ) : (
              <Text style={styles.permissionText}>Checking camera permission...</Text>
            )}

            <View style={styles.manualInputContainer}>
              <Text style={styles.manualLabel}>Profile ID</Text>
              <TextInput
                style={styles.manualInput}
                placeholder="Enter Profile ID manually"
                placeholderTextColor="#888"
                value={manualProfileId}
                onChangeText={setManualProfileId}
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.manualButton} onPress={handleManualLink}>
                <Text style={styles.manualButtonText}>Link</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setLinkModalVisible(false);
                setScanned(false);
                setManualProfileId('');
              }}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Detail View Modal for Selected Profile */}
      <Modal
        visible={detailModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.detailModalOverlay}>
          <View style={styles.detailModalContent}>
            <Text style={styles.detailModalTitle}>{selectedProfile?.name || 'Profile'}</Text>

            <View style={styles.detailField}>
              <Text style={styles.detailLabel}>Profile ID</Text>
              <Text style={styles.detailValue}>{selectedProfile?.id || 'N/A'}</Text>
            </View>

            {profileDetails.address && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Organization Address</Text>
                <Text style={styles.detailValue}>{profileDetails.address}</Text>
              </View>
            )}

            {profileDetails.addressLine2 && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Organization Address (Line 2)</Text>
                <Text style={styles.detailValue}>{profileDetails.addressLine2}</Text>
              </View>
            )}

            {profileDetails.city && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>City</Text>
                <Text style={styles.detailValue}>{profileDetails.city}</Text>
              </View>
            )}

            {profileDetails.state && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>State</Text>
                <Text style={styles.detailValue}>{profileDetails.state}</Text>
              </View>
            )}

            {profileDetails.zipCode && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Zip Code</Text>
                <Text style={styles.detailValue}>{profileDetails.zipCode}</Text>
              </View>
            )}

            {profileDetails.country && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Country</Text>
                <Text style={styles.detailValue}>{profileDetails.country}</Text>
              </View>
            )}

            {profileDetails.primaryPhone && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Primary Phone</Text>
                <Text style={styles.detailValue}>{profileDetails.primaryPhone}</Text>
              </View>
            )}

            {profileDetails.primaryEmail && (
              <View style={styles.detailField}>
                <Text style={styles.detailLabel}>Primary Email</Text>
                <Text style={styles.detailValue}>{profileDetails.primaryEmail}</Text>
              </View>
            )}

            <View style={styles.detailButtons}>
              <TouchableOpacity
                style={styles.detailCancelButton}
                onPress={() => setDetailModalVisible(false)}
              >
                <Text style={styles.detailButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailUnlinkButton}
                onPress={() => {
                  setDetailModalVisible(false);
                  setConfirmUnlinkModalVisible(true);
                }}
              >
                <Text style={styles.detailButtonText}>Unlink</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Unlink Confirmation Modal */}
      <Modal
        visible={confirmUnlinkModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setConfirmUnlinkModalVisible(false)}
      >
        <View style={styles.confirmModalOverlay}>
          <View style={styles.confirmModalContent}>
            <Text style={styles.confirmModalTitle}>Confirm Unlink</Text>
            <Text style={styles.confirmModalMessage}>
              Are you sure you want to unlink? This action cannot be undone.
            </Text>

            <View style={styles.confirmButtons}>
              <TouchableOpacity
                style={styles.confirmCancelButton}
                onPress={() => setConfirmUnlinkModalVisible(false)}
              >
                <Text style={styles.confirmButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmUnlinkButton}
                onPress={confirmUnlink}
              >
                <Text style={styles.confirmButtonText}>Unlink</Text>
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
  mainLinkButton: {
    backgroundColor: '#D40000',
    paddingVertical: 18,
    paddingHorizontal: 60,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 100,
    marginBottom: 40,
  },
  mainLinkButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  linkedSection: {
    width: '100%',
    alignItems: 'center',
  },
  linkedTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  linkedList: {
    width: '100%',
    maxHeight: 300,
  },
  linkedItem: {
    backgroundColor: '#222',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  linkedItemText: {
    color: '#fff',
    fontSize: 16,
  },
  noLinkedText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
  },
  linkModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkModalContent: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    alignItems: 'center',
  },
  linkModalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  scanner: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    marginBottom: 20,
  },
  scanResult: {
    color: '#0f0',
    fontSize: 18,
    marginBottom: 20,
  },
  permissionText: {
    color: '#ff4444',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: '#D40000',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 20,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  manualInputContainer: {
    width: '100%',
    marginTop: 10,
    marginBottom: 20,
  },
  manualLabel: {
    color: '#aaa',
    fontSize: 16,
    marginBottom: 8,
  },
  manualInput: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  manualButton: {
    backgroundColor: '#D40000',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  manualButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginTop: 10,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Detail View Modal
  detailModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailModalContent: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 30,
    width: '85%',
    alignItems: 'center',
  },
  detailModalTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  detailField: {
    width: '100%',
    marginBottom: 16,
  },
  detailLabel: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 4,
  },
  detailValue: {
    color: '#fff',
    fontSize: 16,
  },
  detailButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  detailCancelButton: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    flex: 1,
    marginRight: 10,
  },
  detailUnlinkButton: {
    backgroundColor: '#D40000',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    flex: 1,
  },
  detailButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  // Confirm Unlink Modal
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmModalContent: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 30,
    width: '85%',
    alignItems: 'center',
  },
  confirmModalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  confirmModalMessage: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  confirmButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  confirmCancelButton: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    flex: 1,
    marginRight: 10,
  },
  confirmUnlinkButton: {
    backgroundColor: '#D40000',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    flex: 1,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});