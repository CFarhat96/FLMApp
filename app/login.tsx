// app/login.tsx
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import Colors from '../constants/Colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  logo: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    marginTop: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 20,
  },
  formArea: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
  },
  biometricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 25,
  },
  biometricText: {
    color: '#fff',
    fontSize: 16,
  },
  fingerprintIcon: {
    marginLeft: 10,
  },
  loginButton: {
    backgroundColor: '#000',
    borderWidth: 2,
    borderColor: '#D40000',
    padding: 15,
    borderRadius: 25,
    marginVertical: 20,
  },
  loginButtonActive: {
    backgroundColor: '#D40000',
    borderWidth: 0,
  },
  loginButtonText: {
    color: '#D40000',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginButtonTextActive: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  registerText: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
  },
  registerLink: {
    color: '#D40000',
    fontWeight: 'bold',
  },
  forgotPassword: {
    color: '#D40000',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 15,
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

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [biometricErrorModalVisible, setBiometricErrorModalVisible] = useState(false);
  const [biometricErrorMessage, setBiometricErrorMessage] = useState('');

  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  const isLoginReady = identifier.trim() && password.trim();

  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedIdentifier = await AsyncStorage.getItem('savedIdentifier');
        if (savedIdentifier) setIdentifier(savedIdentifier);

        const savedBiometric = await SecureStore.getItemAsync('biometricEnabled');
        if (savedBiometric === 'true') {
          setBiometricEnabled(true);
          authenticateWithBiometric();
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadSavedData();
  }, []);

  const authenticateWithBiometric = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Login with biometric',
        fallbackLabel: 'Use password',
      });

      if (result.success) {
        await AsyncStorage.setItem('isLoggedIn', 'true');
        router.replace('/user-app/(my-systems)'); // ← Fixed: direct to My Systems tab
      }
    } catch (e) {
      // Silent fail
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      if (!password) {
        setBiometricErrorMessage('Please enter your password before enabling biometric login');
        setBiometricErrorModalVisible(true);
        setBiometricEnabled(false);
        return;
      }

      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        setBiometricErrorMessage('Your device does not support biometric authentication');
        setBiometricErrorModalVisible(true);
        setBiometricEnabled(false);
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        setBiometricErrorMessage('No biometric data registered on this device');
        setBiometricErrorModalVisible(true);
        setBiometricEnabled(false);
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to enable biometric login',
      });

      if (result.success) {
        setBiometricEnabled(true);
        await SecureStore.setItemAsync('biometricEnabled', 'true');
        router.replace('/user-app/(my-systems)'); // ← Fixed: direct to My Systems
      } else {
        setBiometricEnabled(false);
      }
    } else {
      setBiometricEnabled(false);
      await SecureStore.deleteItemAsync('biometricEnabled');
    }
  };

  const handleManualBiometric = () => {
    authenticateWithBiometric();
  };

  const handleLogin = async () => {
    if (!identifier || !password) {
      setErrorModalVisible(true);
      return;
    }

    try {
      const savedUsername = await AsyncStorage.getItem('userUsername');
      const savedEmail = await AsyncStorage.getItem('userEmail');
      const savedPassword = await AsyncStorage.getItem('userPassword');

      if (
        (identifier === savedUsername || identifier === savedEmail) &&
        password === savedPassword
      ) {
        await AsyncStorage.setItem('savedIdentifier', identifier);
        await AsyncStorage.setItem('isLoggedIn', 'true');
        router.replace('/user-app/(my-systems)'); // ← Fixed: direct to My Systems
      } else {
        setErrorModalVisible(true);
      }
    } catch (e) {
      console.error(e);
      setErrorModalVisible(true);
    }
  };

  const handleForgotPassword = async () => {
    if (!identifier) {
      setErrorModalVisible(true);
      return;
    }

    try {
      const savedUsername = await AsyncStorage.getItem('userUsername');
      const savedEmail = await AsyncStorage.getItem('userEmail');
      const savedPassword = await AsyncStorage.getItem('userPassword');

      if (identifier !== savedUsername && identifier !== savedEmail) {
        setErrorModalVisible(true);
        return;
      }

      setForgotModalVisible(true);
    } catch (e) {
      console.error(e);
      setErrorModalVisible(true);
    }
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
          <Image
            source={require('@/assets/images/flm-logo.png')} // ← Fixed: use root alias for consistency
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Systems Management App</Text>
          <Text style={styles.subtitle}>Manage Your Lighting / Security Systems</Text>

          <View style={styles.formArea}>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                placeholder="Username / Email"
                placeholderTextColor={colors.placeholder}
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                placeholder="Password"
                placeholderTextColor={colors.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.biometricRow}>
              <Text style={styles.biometricText}>Enable Biometric Login</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleBiometricToggle}
                  trackColor={{ true: '#D40000' }}
                  thumbColor={biometricEnabled ? '#fff' : '#f4f3f4'}
                />
                {biometricEnabled && (
                  <TouchableOpacity onPress={handleManualBiometric}>
                    <MaterialIcons
                      name="fingerprint"
                      size={28}
                      color="#D40000"
                      style={styles.fingerprintIcon}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoginReady && styles.loginButtonActive,
              ]}
              onPress={handleLogin}
              disabled={!isLoginReady}
            >
              <Text
                style={
                  isLoginReady ? styles.loginButtonTextActive : styles.loginButtonText
                }
              >
                Login
              </Text>
            </TouchableOpacity>

            <Text style={styles.registerText}>
              Don't have an account?{' '}
              <Text
                style={styles.registerLink}
                onPress={() => router.push('/register')} // ← Fixed: absolute path
              >
                Create Account
              </Text>
            </Text>

            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPassword}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Error Modal for empty fields or invalid login */}
      <Modal
        transparent={true}
        visible={errorModalVisible}
        animationType="fade"
        onRequestClose={() => setErrorModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setErrorModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Error</Text>
            <Text style={styles.modalText}>
              {identifier ? 'Invalid username/email or password' : 'Please fill in all fields'}
            </Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setErrorModalVisible(false)}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Biometric Error Modal */}
      <Modal
        transparent={true}
        visible={biometricErrorModalVisible}
        animationType="fade"
        onRequestClose={() => setBiometricErrorModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setBiometricErrorModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Error</Text>
            <Text style={styles.modalText}>{biometricErrorMessage}</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setBiometricErrorModalVisible(false)}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Forgot Password Modal */}
      <Modal
        transparent={true}
        visible={forgotModalVisible}
        animationType="fade"
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setForgotModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Forgot Password</Text>
            <Text style={styles.modalText}>
              A password recovery email has been sent to your email.
            </Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setForgotModalVisible(false)}>
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}