import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// Safe, pure JS UUID v4 generator (no crypto dependency)
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: -65,
  },
  backArrow: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 15,
  },
  logo: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    marginTop: -5,
    marginBottom: -30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 2,
  },
  formArea: {
    width: '100%',
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 20,
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    backgroundColor: '#222',
    color: '#fff',
  },
  dropdown: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    justifyContent: 'center',
    backgroundColor: '#222',
  },
  dropdownText: {
    color: '#fff',
    fontSize: 16,
  },
  dropdownPlaceholder: {
    color: '#aaa',
  },
  dropdownOptions: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    backgroundColor: '#222',
    borderRadius: 15,
    elevation: 5,
    zIndex: 1000,
    maxHeight: 250, // Increased slightly for better scrolling
    overflow: 'scroll',
  },
  dropdownOption: {
    padding: 15,
  },
  dropdownOptionText: {
    color: '#fff',
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  halfInput: {
    flex: 1,
    marginHorizontal: 5,
  },
  buttonDark: {
    backgroundColor: '#000',
    borderWidth: 2,
    borderColor: '#D40000',
    padding: 15,
    borderRadius: 25,
    marginVertical: 15,
  },
  buttonActive: {
    backgroundColor: '#D40000',
    borderWidth: 0,
  },
  buttonTextDark: {
    color: '#D40000',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonTextActive: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginText: {
    color: '#aaa',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 7,
  },
  loginLink: {
    color: '#D40000',
    fontWeight: 'bold',
  },
  // Modal styles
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
  modalButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Login Modal specific styles
  loginModalInput: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    backgroundColor: '#222',
    color: '#fff',
    marginBottom: 15,
  },
  loginButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  loginCancelButton: {
    backgroundColor: '#333',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
  },
  loginButtonDark: {
    backgroundColor: '#000',
    borderWidth: 2,
    borderColor: '#D40000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
  },
  loginButtonActive: {
    backgroundColor: '#D40000',
    borderWidth: 0,
  },
  loginButtonTextDark: {
    color: '#D40000',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginButtonTextActive: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createAccountText: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  createAccountLink: {
    color: '#D40000',
    fontWeight: 'bold',
  },
  // Error Modal styles
  errorModalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
  },
  errorModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D40000',
    marginBottom: 20,
  },
});

export default function RegisterOrganization() {
  const [orgName, setOrgName] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgAddressLine2, setOrgAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [primaryEmail, setPrimaryEmail] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [isAccountLinked, setIsAccountLinked] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // Login Modal states
  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [errorModalVisible, setErrorModalVisible] = useState(false);

  const router = useRouter();

  const usStates = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
    'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
    'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey',
    'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
    'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
  ];

  const isFormReady = 
    orgName.trim() &&
    orgAddress.trim() &&
    city.trim() &&
    state.trim() &&
    zipCode.trim() &&
    isAccountLinked;

  const handleRegister = async () => {
    if (!isFormReady) {
      alert('Please fill all required fields and link an account');
      return;
    }

    try {
      const orgProfileId = generateUUID(); // Use the safe generator

      // Save organization details with per-org prefix
      const prefix = `org_${orgProfileId}_`;
      await AsyncStorage.setItem(prefix + 'Name', orgName.trim());
      await AsyncStorage.setItem(prefix + 'Address', orgAddress.trim());
      await AsyncStorage.setItem(prefix + 'AddressLine2', orgAddressLine2.trim());
      await AsyncStorage.setItem(prefix + 'City', city.trim());
      await AsyncStorage.setItem(prefix + 'State', state.trim());
      await AsyncStorage.setItem(prefix + 'ZipCode', zipCode.trim());
      await AsyncStorage.setItem(prefix + 'Country', country.trim());
      await AsyncStorage.setItem(prefix + 'PrimaryPhone', primaryPhone.trim());
      await AsyncStorage.setItem(prefix + 'PrimaryEmail', primaryEmail.trim());
      await AsyncStorage.setItem('orgProfileId', orgProfileId); // Still save the latest ID for compatibility

      // Add this new organization to the user's persistent linked organizations array
      const currentLinked = await AsyncStorage.getItem('linkedOrganizations');
      let linked = currentLinked ? JSON.parse(currentLinked) : [];
      if (!linked.some((org: any) => org.id === orgProfileId)) {
        linked.push({ id: orgProfileId, name: orgName.trim() });
        await AsyncStorage.setItem('linkedOrganizations', JSON.stringify(linked));
      }

      // Also save orgAdminUserId (for backward compatibility if needed)
      const userProfileId = await AsyncStorage.getItem('userProfileId');
      if (userProfileId) {
        await AsyncStorage.setItem('orgAdminUserId', userProfileId);
      }
    } catch (e) {
      console.error(e);
    }

    setSuccessModalVisible(true);
  };

  const closeSuccessModal = () => {
    setSuccessModalVisible(false);
    router.push('/login'); // Redirect to login page instead of back
  };

  const openLinkAccountModal = () => {
    setLoginModalVisible(true);
  };

  const closeLoginModal = () => {
    setLoginModalVisible(false);
    setLoginUsername('');
    setLoginPassword('');
  };

  const handleLogin = async () => {
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setErrorModalVisible(true);
      return;
    }

    try {
      const savedUsername = await AsyncStorage.getItem('userUsername');
      const savedEmail = await AsyncStorage.getItem('userEmail');
      const savedPassword = await AsyncStorage.getItem('userPassword');
      const userProfileId = await AsyncStorage.getItem('userProfileId');

      if (
        (loginUsername === savedUsername || loginUsername === savedEmail) &&
        loginPassword === savedPassword &&
        userProfileId
      ) {
        // Link the current user's profile ID as the admin of this organization
        await AsyncStorage.setItem('orgAdminUserId', userProfileId);
        setIsAccountLinked(true);
        closeLoginModal();
      } else {
        setErrorModalVisible(true);
      }
    } catch (e) {
      console.error(e);
      setErrorModalVisible(true);
    }
  };

  const closeErrorModal = () => {
    setErrorModalVisible(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          {/* Back Arrow */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>
          </View>

          <Image
            source={require('../assets/images/flm-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Create Organization Profile</Text>
          <Text style={styles.subtitle}>Manage all of your organization systems in one secure place</Text>

          <View style={styles.formArea}>
            {/* Organization Name */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Organization Name"
                placeholderTextColor="#aaa"
                value={orgName}
                onChangeText={setOrgName}
              />
            </View>

            {/* Organization Address */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Organization Address"
                placeholderTextColor="#aaa"
                value={orgAddress}
                onChangeText={setOrgAddress}
              />
            </View>

            {/* Organization Address (Line 2) - Optional */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Organization Address (Line 2)"
                placeholderTextColor="#aaa"
                value={orgAddressLine2}
                onChangeText={setOrgAddressLine2}
              />
            </View>

            {/* City */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="City"
                placeholderTextColor="#aaa"
                value={city}
                onChangeText={setCity}
              />
            </View>

            {/* State (dropdown) + Zip Code */}
            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfInput]}>
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => setShowStateDropdown(!showStateDropdown)}
                >
                  <Text style={[styles.dropdownText, !state && styles.dropdownPlaceholder]}>
                    {state || 'State'}
                  </Text>
                </TouchableOpacity>
                {showStateDropdown && (
                  <ScrollView 
                    style={styles.dropdownOptions}
                    nestedScrollEnabled={true} // Enables smooth scrolling in nested ScrollView
                  >
                    {usStates.map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={styles.dropdownOption}
                        onPress={() => {
                          setState(st);
                          setShowStateDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownOptionText}>{st}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              <View style={[styles.inputContainer, styles.halfInput]}>
                <TextInput
                  style={styles.input}
                  placeholder="Zip Code"
                  placeholderTextColor="#aaa"
                  value={zipCode}
                  onChangeText={setZipCode}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Country */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Country"
                placeholderTextColor="#aaa"
                value={country}
                onChangeText={setCountry}
                editable={false} // Locked to US for now
              />
            </View>

            {/* Primary Phone Number */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Primary Phone Number"
                placeholderTextColor="#aaa"
                value={primaryPhone}
                onChangeText={setPrimaryPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Primary Email */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Primary Email"
                placeholderTextColor="#aaa"
                value={primaryEmail}
                onChangeText={setPrimaryEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Link Account Button */}
            <TouchableOpacity
              style={[
                styles.buttonDark,
                isAccountLinked && styles.buttonActive,
              ]}
              onPress={() => setLoginModalVisible(true)}
            >
              <Text style={isAccountLinked ? styles.buttonTextActive : styles.buttonTextDark}>
                {isAccountLinked ? 'Account Linked' : 'Link Account'}
              </Text>
            </TouchableOpacity>

            {/* Create Organization Profile Button */}
            <TouchableOpacity
              style={[
                styles.buttonDark,
                isFormReady && styles.buttonActive,
              ]}
              onPress={handleRegister}
              disabled={!isFormReady}
            >
              <Text style={isFormReady ? styles.buttonTextActive : styles.buttonTextDark}>
                Create Organization Profile
              </Text>
            </TouchableOpacity>

            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text
                style={styles.loginLink}
                onPress={() => router.push({ pathname: './login' })}
              >
                Login
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Link Account Login Modal */}
      <Modal
        visible={loginModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeLoginModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={closeLoginModal}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Login</Text>

            <TextInput
              style={styles.loginModalInput}
              placeholder="Username / Email"
              placeholderTextColor="#aaa"
              value={loginUsername}
              onChangeText={setLoginUsername}
              autoCapitalize="none"
            />

            <TextInput
              style={styles.loginModalInput}
              placeholder="Password"
              placeholderTextColor="#aaa"
              value={loginPassword}
              onChangeText={setLoginPassword}
              secureTextEntry
            />

            <View style={styles.loginButtonsRow}>
              <TouchableOpacity
                style={styles.loginCancelButton}
                onPress={closeLoginModal}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.loginButtonDark,
                  loginUsername.trim() && loginPassword.trim() && styles.loginButtonActive,
                ]}
                disabled={!loginUsername.trim() || !loginPassword.trim()}
                onPress={handleLogin}
              >
                <Text
                  style={
                    loginUsername.trim() && loginPassword.trim()
                      ? styles.loginButtonTextActive
                      : styles.loginButtonTextDark
                  }
                >
                  Login
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.createAccountText}>
              Don't have an account?{' '}
              <Text
                style={styles.createAccountLink}
                onPress={() => router.push('./register')}
              >
                Create Account
              </Text>
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Error Modal for invalid login */}
      <Modal
        transparent={true}
        visible={errorModalVisible}
        animationType="fade"
        onRequestClose={closeErrorModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={closeErrorModal}
        >
          <View style={styles.errorModalContent}>
            <Text style={styles.errorModalTitle}>Error</Text>
            <Text style={styles.modalText}>Invalid username/email or password.</Text>
            <TouchableOpacity style={styles.modalButton} onPress={closeErrorModal}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Success Modal */}
      <Modal
        transparent={true}
        visible={successModalVisible}
        animationType="fade"
        onRequestClose={closeSuccessModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSuccessModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Success</Text>
            <Text style={styles.modalText}>Organization profile created! Please login.</Text>
            <TouchableOpacity style={styles.modalButton} onPress={closeSuccessModal}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}