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

// Safe UUID v4 generator (no crypto dependency)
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
  usernameContainer: {
    position: 'relative',
  },
  input: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingRight: 100,
    fontSize: 16,
    backgroundColor: '#222',
    color: '#fff',
  },
  useEmailButton: {
    position: 'absolute',
    right: 10,
    top: 12,
  },
  useEmailText: {
    color: '#D40000',
    fontSize: 16,
    fontWeight: 'bold',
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
  organizationText: {
    color: '#aaa',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 12,
  },
  organizationLink: {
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
});

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const router = useRouter();

  // Check if form is ready: all fields filled and passwords match
  const isFormReady = 
    firstName.trim() &&
    lastName.trim() &&
    email.trim() &&
    username.trim() &&
    password.trim() &&
    confirmPassword.trim() &&
    password === confirmPassword;

  const handleUseEmail = () => {
    setUsername(email);
  };

  const handleRegister = async () => {
    if (!isFormReady) {
      alert('Please fill all fields correctly');
      return;
    }

    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      const userProfileId = generateUUID(); // Use the safe generator

      await AsyncStorage.setItem('userName', fullName);
      await AsyncStorage.setItem('userEmail', email.trim());
      await AsyncStorage.setItem('userUsername', username.trim());
      await AsyncStorage.setItem('userPassword', password.trim());
      await AsyncStorage.setItem('userProfileId', userProfileId); // Save the unique ID
    } catch (e) {
      console.error(e);
    }

    setSuccessModalVisible(true);
  };

  const closeSuccessModal = () => {
    setSuccessModalVisible(false);
    router.back(); // Returns to previous page (Organization Profile)
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Manage all of your systems in one secure place</Text>

          <View style={styles.formArea}>
            {/* First Name */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="First Name"
                placeholderTextColor="#aaa"
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>

            {/* Last Name */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Last Name"
                placeholderTextColor="#aaa"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>

            {/* Email */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#aaa"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Username */}
            <View style={[styles.inputContainer, styles.usernameContainer]}>
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#aaa"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.useEmailButton} onPress={handleUseEmail}>
                <Text style={styles.useEmailText}>Use Email</Text>
              </TouchableOpacity>
            </View>

            {/* Password */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#aaa"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {/* Confirm Password */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#aaa"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            {/* Create Account Button */}
            <TouchableOpacity
              style={[
                styles.buttonDark,
                isFormReady && styles.buttonActive,
              ]}
              onPress={handleRegister}
              disabled={!isFormReady}
            >
              <Text
                style={
                  isFormReady ? styles.buttonTextActive : styles.buttonTextDark
                }
              >
                Create Account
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

            {/* New Organization Section */}
            <Text style={styles.organizationText}>
              Organization?{' '}
              <Text
                style={styles.organizationLink}
                onPress={() => router.push('./register-organization')}
              >
                Create Organization Profile
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>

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
          onPress={closeSuccessModal}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Success</Text>
            <Text style={styles.modalText}>Account created! Please login.</Text>
            <TouchableOpacity style={styles.modalButton} onPress={closeSuccessModal}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}