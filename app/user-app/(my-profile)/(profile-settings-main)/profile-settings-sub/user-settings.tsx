import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Image,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function UserSettings() {
  const [photoURI, setPhotoURI] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [originalPhoto, setOriginalPhoto] = useState<string | null>(null);
  const [originalUsername, setOriginalUsername] = useState('');
  const [originalPassword, setOriginalPassword] = useState('');
  const [changesMade, setChangesMade] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState('');
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [pendingChangePassword, setPendingChangePassword] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null); // Added for Profile ID

  const router = useRouter();

  // Modal states
  const [photoPickerModal, setPhotoPickerModal] = useState(false);
  const [permissionModal, setPermissionModal] = useState(false);
  const [permissionMessage, setPermissionMessage] = useState('');

  // Load data including Profile ID
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedPhoto = await AsyncStorage.getItem('profilePhoto');
        const savedUsername = await AsyncStorage.getItem('userUsername');
        const savedPassword = await AsyncStorage.getItem('userPassword');
        const savedProfileId = await AsyncStorage.getItem('userProfileId'); // Load unique ID

        if (savedPhoto) {
          setPhotoURI(savedPhoto);
          setOriginalPhoto(savedPhoto);
        }
        if (savedUsername) {
          setUsername(savedUsername);
          setOriginalUsername(savedUsername);
        }
        if (savedPassword) {
          setPassword(savedPassword);
          setOriginalPassword(savedPassword);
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

  // Detect changes
  useEffect(() => {
    const hasChanges =
      photoURI !== originalPhoto ||
      username.trim() !== originalUsername ||
      password !== originalPassword;

    setChangesMade(hasChanges);
  }, [photoURI, username, password, originalPhoto, originalUsername, originalPassword]);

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
          await AsyncStorage.setItem('profilePhoto', photoURI);
        } else {
          await AsyncStorage.removeItem('profilePhoto');
        }
      }
      if (username.trim() !== originalUsername) {
        await AsyncStorage.setItem('userUsername', username.trim());
      }
      if (password !== originalPassword) {
        await AsyncStorage.setItem('userPassword', password);
      }

      // Update originals
      setOriginalPhoto(photoURI);
      setOriginalUsername(username.trim());
      setOriginalPassword(password);

      setChangesMade(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  // Updated delete account: fully clears everything
  const confirmDeleteAccount = async () => {
    try {
      await AsyncStorage.clear(); // Wipes ALL data (user info, profile, items, everything)
      router.replace('/login');
    } catch (e) {
      console.error(e);
    }
  };

  // Password visibility toggle
  const togglePasswordVisibility = () => {
    if (showPassword) {
      setShowPassword(false);
    } else {
      setPendingChangePassword(false);
      setShowVerifyModal(true);
    }
  };

  // Open change password modal
  const openChangePassword = () => {
    setPendingChangePassword(true);
    setShowVerifyModal(true);
  };

  // Verify current password
  const verifyPasswordAndContinue = () => {
    if (verifyPassword === originalPassword) {
      setShowPassword(true);
      setShowVerifyModal(false);
      setVerifyPassword('');
      if (pendingChangePassword) {
        setShowChangePasswordModal(true);
        setPendingChangePassword(false);
      }
    } else {
      alert('Incorrect password');
      setVerifyPassword('');
    }
  };

  // Save new password
  const saveNewPassword = async () => {
    if (newPassword !== confirmNewPassword) {
      alert('New passwords do not match');
      return;
    }
    if (newPassword === originalPassword) {
      alert('New password must be different');
      return;
    }

    try {
      await AsyncStorage.setItem('userPassword', newPassword);
      setPassword(newPassword);
      setOriginalPassword(newPassword);
      setShowChangePasswordModal(false);
      setNewPassword('');
      setConfirmNewPassword('');
      setChangesMade(true);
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

      {/* Profile ID Field - Added above Username */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Profile ID</Text>
        <Text style={styles.profileIdText}>
          {profileId || 'Not generated yet'}
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Enter your username"
          placeholderTextColor="#aaa"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter new password"
            placeholderTextColor="#aaa"
            secureTextEntry={!showPassword}
            editable={false}
          />
          <TouchableOpacity style={styles.eyeButton} onPress={togglePasswordVisibility}>
            <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.changePasswordButton} onPress={openChangePassword}>
            <Text style={styles.changePasswordText}>Change Password</Text>
          </TouchableOpacity>
        </View>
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
        <Text style={styles.deleteAccountText}>Delete Account</Text>
      </TouchableOpacity>

      {/* Verify Password Modal */}
      <Modal
        visible={showVerifyModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowVerifyModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowVerifyModal(false)}
        >
          <View style={styles.verifyModalContent}>
            <Text style={styles.modalTitle}>Verify Password</Text>
            <Text style={styles.verifyText}>Enter your current password</Text>
            <TextInput
              style={styles.verifyInput}
              value={verifyPassword}
              onChangeText={setVerifyPassword}
              placeholder="Current password"
              placeholderTextColor="#aaa"
              secureTextEntry
              autoFocus
            />
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowVerifyModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDeleteButton}
                onPress={verifyPasswordAndContinue}
              >
                <Text style={styles.modalButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={showChangePasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowChangePasswordModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowChangePasswordModal(false)}
        >
          <View style={styles.changePasswordModalContent}>
            <Text style={styles.modalTitle}>Change Password</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.redCenteredLabel}>Current Password</Text>
              <TextInput
                style={styles.centeredInput}
                value={password}
                editable={false}
                placeholderTextColor="#fff"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.centeredLabel}>New Password</Text>
              <TextInput
                style={styles.centeredInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                placeholderTextColor="#aaa"
                secureTextEntry
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.centeredLabel}>Confirm New Password</Text>
              <TextInput
                style={styles.centeredInput}
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                placeholder="Confirm new password"
                placeholderTextColor="#aaa"
                secureTextEntry
              />
            </View>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowChangePasswordModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDeleteButton}
                onPress={saveNewPassword}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Custom Photo Picker Modal - Buttons separated */}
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

      {/* Delete Account Modal */}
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
            <Text style={styles.modalTitle}>Delete Account</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete your account? This cannot be undone.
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
  centeredLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  redCenteredLabel: {
    color: '#D40000',
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 15,
    borderRadius: 15,
    fontSize: 16,
  },
  centeredInput: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 15,
    borderRadius: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 15,
    paddingRight: 50,
    borderRadius: 15,
    fontSize: 16,
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  eyeIcon: {
    fontSize: 20,
    color: '#aaa',
  },
  changePasswordButton: {
    marginTop: 8,
    alignSelf: 'flex-end',
  },
  changePasswordText: {
    color: '#D40000',
    fontSize: 14,
    fontWeight: 'bold',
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
  verifyModalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
  },
  verifyText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  verifyInput: {
    backgroundColor: '#222',
    color: '#fff',
    width: '100%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  changePasswordModalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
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