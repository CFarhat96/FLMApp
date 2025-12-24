import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const US_STATES = [
  { label: 'Alabama', value: 'AL' },
  { label: 'Alaska', value: 'AK' },
  { label: 'Arizona', value: 'AZ' },
  { label: 'Arkansas', value: 'AR' },
  { label: 'California', value: 'CA' },
  { label: 'Colorado', value: 'CO' },
  { label: 'Connecticut', value: 'CT' },
  { label: 'Delaware', value: 'DE' },
  { label: 'Florida', value: 'FL' },
  { label: 'Georgia', value: 'GA' },
  { label: 'Hawaii', value: 'HI' },
  { label: 'Idaho', value: 'ID' },
  { label: 'Illinois', value: 'IL' },
  { label: 'Indiana', value: 'IN' },
  { label: 'Iowa', value: 'IA' },
  { label: 'Kansas', value: 'KS' },
  { label: 'Kentucky', value: 'KY' },
  { label: 'Louisiana', value: 'LA' },
  { label: 'Maine', value: 'ME' },
  { label: 'Maryland', value: 'MD' },
  { label: 'Massachusetts', value: 'MA' },
  { label: 'Michigan', value: 'MI' },
  { label: 'Minnesota', value: 'MN' },
  { label: 'Mississippi', value: 'MS' },
  { label: 'Missouri', value: 'MO' },
  { label: 'Montana', value: 'MT' },
  { label: 'Nebraska', value: 'NE' },
  { label: 'Nevada', value: 'NV' },
  { label: 'New Hampshire', value: 'NH' },
  { label: 'New Jersey', value: 'NJ' },
  { label: 'New Mexico', value: 'NM' },
  { label: 'New York', value: 'NY' },
  { label: 'North Carolina', value: 'NC' },
  { label: 'North Dakota', value: 'ND' },
  { label: 'Ohio', value: 'OH' },
  { label: 'Oklahoma', value: 'OK' },
  { label: 'Oregon', value: 'OR' },
  { label: 'Pennsylvania', value: 'PA' },
  { label: 'Rhode Island', value: 'RI' },
  { label: 'South Carolina', value: 'SC' },
  { label: 'South Dakota', value: 'SD' },
  { label: 'Tennessee', value: 'TN' },
  { label: 'Texas', value: 'TX' },
  { label: 'Utah', value: 'UT' },
  { label: 'Vermont', value: 'VT' },
  { label: 'Virginia', value: 'VA' },
  { label: 'Washington', value: 'WA' },
  { label: 'West Virginia', value: 'WV' },
  { label: 'Wisconsin', value: 'WI' },
  { label: 'Wyoming', value: 'WY' },
];

export default function PersonalInfo() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [accountType, setAccountType] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [position, setPosition] = useState('');
  const [changesMade, setChangesMade] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        const savedEmail = await AsyncStorage.getItem('userEmail');
        const savedPhone = await AsyncStorage.getItem('userPhone');
        const savedAddress1 = await AsyncStorage.getItem('userAddress1');
        const savedAddress2 = await AsyncStorage.getItem('userAddress2');
        const savedCity = await AsyncStorage.getItem('userCity');
        const savedState = await AsyncStorage.getItem('userState');
        const savedZip = await AsyncStorage.getItem('userZip');
        const savedAccountType = await AsyncStorage.getItem('accountType');
        const savedBusinessName = await AsyncStorage.getItem('businessName');
        const savedPosition = await AsyncStorage.getItem('userPosition');

        if (savedName) setName(savedName);
        if (savedEmail) setEmail(savedEmail);
        if (savedPhone) setPhone(savedPhone);
        if (savedAddress1) setAddress1(savedAddress1);
        if (savedAddress2) setAddress2(savedAddress2);
        if (savedCity) setCity(savedCity);
        if (savedState) setState(savedState);
        if (savedZip) setZip(savedZip);
        if (savedAccountType) setAccountType(savedAccountType);
        if (savedBusinessName) setBusinessName(savedBusinessName);
        if (savedPosition) setPosition(savedPosition);
      } catch (e) {
        console.error(e);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const checkChanges = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        const savedEmail = await AsyncStorage.getItem('userEmail');
        const savedPhone = await AsyncStorage.getItem('userPhone');
        const savedAddress1 = await AsyncStorage.getItem('userAddress1');
        const savedAddress2 = await AsyncStorage.getItem('userAddress2');
        const savedCity = await AsyncStorage.getItem('userCity');
        const savedState = await AsyncStorage.getItem('userState');
        const savedZip = await AsyncStorage.getItem('userZip');
        const savedBusinessName = await AsyncStorage.getItem('businessName');
        const savedPosition = await AsyncStorage.getItem('userPosition');

        if (
          name !== (savedName || '') ||
          email !== (savedEmail || '') ||
          phone !== (savedPhone || '') ||
          address1 !== (savedAddress1 || '') ||
          address2 !== (savedAddress2 || '') ||
          city !== (savedCity || '') ||
          state !== (savedState || '') ||
          zip !== (savedZip || '') ||
          businessName !== (savedBusinessName || '') ||
          position !== (savedPosition || '')
        ) {
          setChangesMade(true);
        } else {
          setChangesMade(false);
        }
      } catch (e) {
        console.error(e);
      }
    };
    checkChanges();
  }, [name, email, phone, address1, address2, city, state, zip, businessName, position]);

  const handleSave = async () => {
    // Basic validation (Name and Email always required)
    if (!name || !email) {
      Alert.alert('Error', 'Name and Email are required');
      return;
    }

    try {
      await AsyncStorage.setItem('userName', name.trim());
      await AsyncStorage.setItem('userEmail', email.trim());
      await AsyncStorage.setItem('userPhone', phone.trim());
      await AsyncStorage.setItem('userAddress1', address1.trim());
      await AsyncStorage.setItem('userAddress2', address2.trim());
      await AsyncStorage.setItem('userCity', city.trim());
      await AsyncStorage.setItem('userState', state);
      await AsyncStorage.setItem('userZip', zip.trim());
      if (accountType === 'Business') {
        await AsyncStorage.setItem('businessName', businessName.trim());
        await AsyncStorage.setItem('userPosition', position.trim());
      }
      setChangesMade(false);
    } catch (e) {
      console.error(e);
    }
  };

  const isBusiness = accountType === 'Business';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        {/* Business Fields - only shown for Business accounts */}
        {isBusiness && (
          <>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Business Name</Text>
              <TextInput
                style={styles.input}
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="Enter business name"
                placeholderTextColor="#aaa"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Position</Text>
              <TextInput
                style={styles.input}
                value={position}
                onChangeText={setPosition}
                placeholder="Your position (optional)"
                placeholderTextColor="#aaa"
              />
            </View>
          </>
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor="#aaa"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#aaa"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            placeholderTextColor="#aaa"
            keyboardType="phone-pad"
          />
        </View>

        {/* Address Fields */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>{isBusiness ? 'Business Address' : 'Address'}</Text>
          <TextInput
            style={styles.input}
            value={address1}
            onChangeText={setAddress1}
            placeholder="Street address"
            placeholderTextColor="#aaa"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>{isBusiness ? 'Business Address (Line 2)' : 'Address (Line 2)'}</Text>
          <TextInput
            style={styles.input}
            value={address2}
            onChangeText={setAddress2}
            placeholder="Apt, suite, etc. (optional)"
            placeholderTextColor="#aaa"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>City</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor="#aaa"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>State</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={state}
              onValueChange={(itemValue) => setState(itemValue)}
              style={styles.picker}
              dropdownIconColor="#fff"
            >
              <Picker.Item label="Select a state" value="" />
              {US_STATES.map((s) => (
                <Picker.Item key={s.value} label={s.label} value={s.value} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Zip</Text>
          <TextInput
            style={styles.input}
            value={zip}
            onChangeText={setZip}
            placeholder="Zip code"
            placeholderTextColor="#aaa"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Country</Text>
          <TextInput
            style={styles.input}
            value="United States"
            editable={false}
            placeholderTextColor="#fff"
          />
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
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  formContainer: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 15,
    borderRadius: 15,
    fontSize: 16,
  },
  pickerContainer: {
    backgroundColor: '#222',
    borderRadius: 15,
  },
  picker: {
    color: '#fff',
  },
  saveButton: {
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 40,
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
});