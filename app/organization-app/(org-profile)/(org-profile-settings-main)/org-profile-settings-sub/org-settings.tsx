import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function OrgSettings() {
  const [photoURI, setPhotoURI] = useState<string | null>(null);
  const [originalPhoto, setOriginalPhoto] = useState<string | null>(null);
  const [changesMade, setChangesMade] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null); // Organization Profile ID

  const router = useRouter();

  // Modal states
  const [photoPickerModal, setPhotoPickerModal] = useState(false);
  const [permissionModal, setPermissionModal] = useState(false);
  const [permissionMessage, setPermissionMessage] = useState('');

  // Load data including Organization Profile ID
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedPhoto = await AsyncStorage.getItem('orgProfilePhoto'); // Assuming org-specific photo key
        const savedProfileId = await AsyncStorage.getItem('orgProfileId'); // Load Org unique ID

        if (savedPhoto) {
          setPhotoURI(savedPhoto);
          setOriginalPhoto(savedPhoto);
        }
        if (savedProfileId) {
          setProfileId(savedProfileId);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadData();
  }, []);

  // Detect changes (now only photo)
  useEffect(() => {
    const hasChanges = photoURI !== originalPhoto;
    setChangesMade(hasChanges);
  }, [photoURI, originalPhoto]);

  const openPhotoPicker = () => {
    setPhotoPickerModal(true);
  };

  const takePhoto = async () => {
    setPhotoPickerModal(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setPermissionMessage('Camera access is needed to take a photo.');
      setPermissionModal(true);
      setTimeout(() => setPermissionModal(false), 3000);
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      handlePhotoResult(result.assets[0].uri);
    }
  };

  const chooseFromGallery = async () => {
    setPhotoPickerModal(false);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPermissionMessage('Gallery access is needed to choose a photo.');
      setPermissionModal(true);
      setTimeout(() => setPermissionModal(false), 3000);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      handlePhotoResult(result.assets[0].uri);
    }
  };

  const handlePhotoResult = (uri: string) => {
    setPhotoURI(uri);
  };

  const removePhoto = async () => {
    setPhotoURI(null);
  };

  const handleSave = async () => {
    try {
      if (photoURI !== originalPhoto) {
        if (photoURI) {
          await AsyncStorage.setItem('orgProfilePhoto', photoURI); // Org-specific photo key
        } else {
          await AsyncStorage.removeItem('orgProfilePhoto');
        }
      }

      // Update original
      setOriginalPhoto(photoURI);
      setChangesMade(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    try {
      await AsyncStorage.clear(); // Wipes ALL data
      router.replace('/login');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      {/* Dynamic top spacer */}
      <View style={[styles.topSpacer, photoURI && styles.topSpacerWithPhoto]} />

      {photoURI && (
        <View style={styles.photoContainer}>
          <Image source={{ uri: photoURI }} style={styles.photo} />
          <TouchableOpacity style={styles.removeButton} onPress={removePhoto}>
            <Text style={styles.removeText}>×</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.photoButton} onPress={openPhotoPicker}>
        <Text style={styles.photoButtonText}>
          {photoURI ? 'Change Picture' : 'Add Profile Picture'}
        </Text>
      </TouchableOpacity>

      {/* Organization Profile ID Field */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Organization Profile ID</Text>
        <Text style={styles.profileIdText}>
          {profileId || 'Not generated yet'}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.saveButton,
          changesMade ? styles.saveButtonActive : styles.saveButtonInactive,
        ]}
        onPress={handleSave}
        disabled={!changesMade}
      >
        <Text
          style={[
            styles.saveButtonText,
            changesMade ? styles.saveButtonTextActive : styles.saveButtonTextInactive,
          ]}
        >
          {changesMade ? 'Save' : 'Saved'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteAccountButton} onPress={handleDeleteAccount}>
        <Text style={styles.deleteAccountText}>Delete Organization</Text>
      </TouchableOpacity>

      {/* Custom Photo Picker Modal */}
      <Modal
        visible={photoPickerModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPhotoPickerModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPhotoPickerModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {photoURI ? 'Change Picture' : 'Add Profile Picture'}
            </Text>
            <TouchableOpacity style={styles.photoModalButton} onPress={takePhoto}>
              <Text style={styles.photoModalButtonText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoModalButton} onPress={chooseFromGallery}>
              <Text style={styles.photoModalButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.photoModalCancelButton}
              onPress={() => setPhotoPickerModal(false)}
            >
              <Text style={styles.photoModalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Permission Denied Modal */}
      <Modal
        visible={permissionModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPermissionModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPermissionModal(false)}
        >
          <View style={styles.permissionModalContent}>
            <Text style={styles.permissionText}>Permission Required</Text>
            <Text style={styles.permissionMessage}>{permissionMessage}</Text>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Delete Organization Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDeleteModal(false)}
        >
          <View style={styles.deleteModalContent}>
            <Text style={styles.modalTitle}>Delete Organization</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete this organization profile? This cannot be undone.
            </Text>
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDeleteButton}
                onPress={confirmDeleteAccount}
              >
                <Text style={styles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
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
  topSpacer: {
    height: 60,
  },
  topSpacerWithPhoto: {
    height: 10,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  photo: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    borderColor: '#D40000',
  },
  removeButton: {
    position: 'absolute',
    top: 10,
    right: 100,
    backgroundColor: '#D40000',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  photoButton: {
    backgroundColor: '#222',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 25,
  },
  photoButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
  },
  profileIdText: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 15,
    borderRadius: 15,
    fontSize: 16,
  },
  saveButton: {
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },
  saveButtonInactive: {
    borderWidth: 2,
    borderColor: '#D40000',
    backgroundColor: 'transparent',
  },
  saveButtonActive: {
    backgroundColor: '#D40000',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButtonTextInactive: {
    color: '#D40000',
  },
  saveButtonTextActive: {
    color: '#fff',
  },
  deleteAccountButton: {
    marginTop: 50,
    alignItems: 'center',
  },
  deleteAccountText: {
    color: '#D40000',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  deleteModalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  modalTitle: {
    fontSize: 20,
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
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalCancelButton: {
    backgroundColor: '#333',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalDeleteButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  permissionModalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
  },
  permissionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  permissionMessage: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  // Photo Picker Modal specific styles
  photoModalButton: {
    backgroundColor: '#222',
    padding: 15,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  photoModalButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  photoModalCancelButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },
  photoModalCancelText: {
    color: '#aaa',
    fontSize: 18,
  },
});