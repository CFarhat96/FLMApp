import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-qr-code';

export default function OrgProfileMain() {
  const router = useRouter();
  const [userName, setUserName] = useState('Christopher Farhat');
  const [photoURI, setPhotoURI] = useState<string | null>(null);
  const [orgName, setOrgName] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgAddressLine2, setOrgAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [primaryEmail, setPrimaryEmail] = useState('');
  const [orgProfileId, setOrgProfileId] = useState<string | null>(null);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          // Force clear previous photo state on every focus
          setPhotoURI(null);

          // Load user name (still shown)
          const savedName = await AsyncStorage.getItem('userName');
          
          // Organization-specific profile photo
          const savedPhoto = await AsyncStorage.getItem('orgProfilePhoto');

          // Load latest orgProfileId
          const savedOrgProfileId = await AsyncStorage.getItem('orgProfileId');

          if (savedName) setUserName(savedName);

          // Explicitly handle photo: only set if exists, otherwise keep null
          if (savedPhoto) {
            setPhotoURI(savedPhoto);
          } else {
            setPhotoURI(null);
          }

          if (savedOrgProfileId) {
            setOrgProfileId(savedOrgProfileId);

            const prefix = `org_${savedOrgProfileId}_`;

            const savedOrgName = await AsyncStorage.getItem(prefix + 'Name');
            const savedOrgAddress = await AsyncStorage.getItem(prefix + 'Address');
            const savedOrgAddressLine2 = await AsyncStorage.getItem(prefix + 'AddressLine2');
            const savedCity = await AsyncStorage.getItem(prefix + 'City');
            const savedState = await AsyncStorage.getItem(prefix + 'State');
            const savedZipCode = await AsyncStorage.getItem(prefix + 'ZipCode');
            const savedCountry = await AsyncStorage.getItem(prefix + 'Country');
            const savedPrimaryPhone = await AsyncStorage.getItem(prefix + 'PrimaryPhone');
            const savedPrimaryEmail = await AsyncStorage.getItem(prefix + 'PrimaryEmail');

            if (savedOrgName) setOrgName(savedOrgName.trim());
            if (savedOrgAddress) setOrgAddress(savedOrgAddress.trim());
            if (savedOrgAddressLine2) setOrgAddressLine2(savedOrgAddressLine2.trim());
            if (savedCity) setCity(savedCity.trim());
            if (savedState) setState(savedState.trim());
            if (savedZipCode) setZipCode(savedZipCode.trim());
            if (savedCountry) setCountry(savedCountry.trim());
            if (savedPrimaryPhone) setPrimaryPhone(savedPrimaryPhone.trim());
            if (savedPrimaryEmail) setPrimaryEmail(savedPrimaryEmail.trim());
          }
        } catch (e) {
          console.error('Error loading organization profile:', e);
        }
      };

      loadData();
    }, [])
  );

  const handleLogout = async () => {
    try {
      await AsyncStorage.setItem('isLoggedIn', 'false');
      router.replace('/login');
    } catch (e) {
      console.error(e);
    }
  };

  const getVCardData = () => {
    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';

    // Include Org-Profile-ID
    if (orgProfileId) {
      vcard += `NOTE:Org-Profile-ID:${orgProfileId}\n`;
    }

    // Organization Name
    if (orgName) vcard += `ORG:${orgName}\n`;

    // Address (combine all address fields)
    let addressParts = [];
    if (orgAddress) addressParts.push(orgAddress);
    if (orgAddressLine2) addressParts.push(orgAddressLine2);
    if (city) addressParts.push(city);
    if (state) addressParts.push(state);
    if (zipCode) addressParts.push(zipCode);
    if (country) addressParts.push(country);

    if (addressParts.length > 0) {
      vcard += `ADR:${addressParts.join(';')}\n`;
    }

    // Phone and Email
    if (primaryPhone) vcard += `TEL;TYPE=WORK,VOICE:${primaryPhone}\n`;
    if (primaryEmail) vcard += `EMAIL;TYPE=WORK:${primaryEmail}\n`;

    vcard += 'END:VCARD';
    return vcard;
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileHeader}>
        <TouchableOpacity
          style={styles.switchProfileButton}
          onPress={() => router.push('/user-app/(my-profile)/prof-main')}
        >
          <Text style={styles.switchProfileText}>Switch Profile</Text>
        </TouchableOpacity>

        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={() => setAvatarModalVisible(true)}>
            {photoURI ? (
              <Image source={{ uri: photoURI }} style={styles.avatar} resizeMode="cover" />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>🏢</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setQrModalVisible(true)}
            style={styles.qrButton}
          >
            <View style={styles.qrSmallContainer}>
              <Text style={styles.qrSmall}>▪▪</Text>
              <Text style={styles.qrSmall}>▪ ▪</Text>
              <Text style={styles.qrSmall}>▪▪</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.name}>{userName}</Text>

        {orgName && (
          <View style={styles.businessInfoContainer}>
            <Text style={styles.businessName}>{orgName}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ACCOUNT</Text>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(org-profile-settings-main)/org-prof-set-main')}>
          <Text style={styles.menuText}>Organization's Settings</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(about)/about')}>
          <Text style={styles.menuText}>About</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('./(help-support)/help-support')}>
          <Text style={styles.menuText}>Help & Support</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Version 1.0.0</Text>

      <Modal
        visible={avatarModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAvatarModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAvatarModalVisible(false)}
        >
          <View style={styles.avatarLargeContainer}>
            {photoURI ? (
              <Image source={{ uri: photoURI }} style={styles.avatarLarge} resizeMode="cover" />
            ) : (
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>🏢</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={qrModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setQrModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setQrModalVisible(false)}
        >
          <View style={styles.qrModalContent}>
            <QRCode
              value={getVCardData()}
              size={300}
              level="H"
            />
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
    padding: 0,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
    position: 'relative',
  },
  switchProfileButton: {
    position: 'absolute',
    top: -20,
    right: 20,
    backgroundColor: '#000',
    borderWidth: 2,
    borderColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  switchProfileText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D40000',
  },
  avatarText: {
    fontSize: 50,
  },
  qrButton: {
    position: 'absolute',
    right: -15,
    top: 70,
  },
  qrSmallContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#333',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D40000',
  },
  qrSmall: {
    color: '#fff',
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 3,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  businessInfoContainer: {
    alignItems: 'center',
    marginTop: 5,
  },
  businessName: {
    fontSize: 18,
    color: '#aaa',
    marginBottom: -25,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 10,
    marginLeft: 10,
  },
  menuItem: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuText: {
    color: '#fff',
    fontSize: 18,
  },
  arrow: {
    color: '#aaa',
    fontSize: 24,
  },
  logoutButton: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D40000',
  },
  logoutText: {
    color: '#D40000',
    fontSize: 18,
    fontWeight: 'bold',
  },
  version: {
    color: '#aaa',
    textAlign: 'center',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLargeContainer: {
    alignItems: 'center',
  },
  avatarLarge: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 6,
    borderColor: '#D40000',
  },
  avatarLargeText: {
    fontSize: 150,
  },
  qrModalContent: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
  },
});