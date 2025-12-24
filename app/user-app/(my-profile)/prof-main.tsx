// app/user-app/(my-profile)/prof-main.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-qr-code';

export default function Profile() {
  const router = useRouter();
  const [userName, setUserName] = useState('Christopher Farhat');
  const [photoURI, setPhotoURI] = useState<string | null>(null);
  const [accountType, setAccountType] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [position, setPosition] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  // States for Switch Profile (multiple linked organizations)
  const [linkedOrganizations, setLinkedOrganizations] = useState<{ id: string; name: string }[]>([]);
  const [switchModalVisible, setSwitchModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          const savedName = await AsyncStorage.getItem('userName');
          const savedPhoto = await AsyncStorage.getItem('profilePhoto');
          const savedAccountType = await AsyncStorage.getItem('accountType');
          const savedBusinessName = await AsyncStorage.getItem('businessName');
          const savedPosition = await AsyncStorage.getItem('userPosition');
          const savedUsername = await AsyncStorage.getItem('userUsername');
          const savedEmail = await AsyncStorage.getItem('userEmail');
          const savedLinkedOrgs = await AsyncStorage.getItem('linkedOrganizations');
          const orgAdminId = await AsyncStorage.getItem('orgAdminUserId'); // From latest org creation
          const latestOrgName = await AsyncStorage.getItem('orgName'); // From latest org creation

          if (savedName) setUserName(savedName);
          if (savedPhoto) setPhotoURI(savedPhoto);
          else setPhotoURI(null);
          if (savedAccountType) setAccountType(savedAccountType);
          if (savedBusinessName) setBusinessName(savedBusinessName.trim());
          if (savedPosition) setPosition(savedPosition.trim());
          if (savedUsername) setUsername(savedUsername.trim());
          if (savedEmail) setEmail(savedEmail.trim());

          // Load linked organizations (array of {id, name})
          let linked = savedLinkedOrgs ? JSON.parse(savedLinkedOrgs) : [];

          // If a new org was created (orgAdminUserId exists), add it if not already present
          if (orgAdminId && !linked.some((org: any) => org.id === orgAdminId)) {
            const orgNameToUse = latestOrgName || 'Organization Profile';
            linked.push({ id: orgAdminId, name: orgNameToUse });
            await AsyncStorage.setItem('linkedOrganizations', JSON.stringify(linked));
          }

          setLinkedOrganizations(linked);
        } catch (e) {
          console.error(e);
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

  const isBusiness = accountType === 'Business';

  const getVCardData = () => {
    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
    if (isBusiness && businessName) {
      vcard += `ORG:${businessName}\n`;
    }
    vcard += `FN:${userName}\n`;
    if (isBusiness && position) {
      vcard += `TITLE:${position}\n`;
    }
    if (username) {
      vcard += `NICKNAME:${username}\n`;
    }
    if (email) {
      vcard += `EMAIL:${email}\n`;
    }
    vcard += 'END:VCARD';
    return vcard;
  };

  // Handle switching profiles
  const handleSwitchProfile = () => {
    if (linkedOrganizations.length === 1) {
      // Directly switch to the only linked profile
      const singleOrg = linkedOrganizations[0];
      router.push({
        pathname: '/organization-app/(org-profile)/org-prof-main',
        params: { orgId: singleOrg.id },
      });
    } else {
      // Multiple → show selection modal
      setSwitchModalVisible(true);
    }
  };

  // Handle selecting a profile from modal
  const switchToProfile = (orgId: string) => {
    setSwitchModalVisible(false);
    router.push({
      pathname: '/organization-app/(org-profile)/org-prof-main',
      params: { orgId },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileHeader}>
        {/* Switch Profile Button - Top right, only if linked organizations exist */}
        {linkedOrganizations.length > 0 && (
          <TouchableOpacity
            style={styles.switchProfileButton}
            onPress={handleSwitchProfile}
          >
            <Text style={styles.switchProfileText}>Switch Profile</Text>
          </TouchableOpacity>
        )}

        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={() => setAvatarModalVisible(true)}>
            {photoURI ? (
              <Image source={{ uri: photoURI }} style={styles.avatar} resizeMode="cover" />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>👤</Text>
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

        {isBusiness && (
          <View style={styles.businessInfoContainer}>
            {businessName && <Text style={styles.businessName}>{businessName}</Text>}
            {position && <Text style={styles.position}>{position}</Text>}
          </View>
        )}
      </View>

      <View style={[styles.section, isBusiness && styles.sectionBusiness]}>
        <Text style={styles.sectionTitle}>ACCOUNT</Text>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => router.push('./(my-profile)/(profile-settings-main)/prof-set-main')}
        >
          <Text style={styles.menuText}>Settings</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => router.push('./(my-profile)/(about)/about')}
        >
          <Text style={styles.menuText}>About</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => router.push('./(my-profile)/(help-support)/help-support')}
        >
          <Text style={styles.menuText}>Help & Support</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Version 1.0.0</Text>

      {/* Existing Avatar Modal */}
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
                <Text style={styles.avatarLargeText}>👤</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Existing QR Code Modal */}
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
            <QRCode value={getVCardData()} size={300} level="H" />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Switch Profile Modal - Dropdown list of linked profiles */}
      <Modal
        visible={switchModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSwitchModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSwitchModalVisible(false)}
        >
          <View style={styles.switchModalContent}>
            <Text style={styles.switchModalTitle}>Switch Profile</Text>
            {linkedOrganizations.length > 0 ? (
              linkedOrganizations.map((org) => (
                <TouchableOpacity
                  key={org.id}
                  style={styles.switchOption}
                  onPress={() => switchToProfile(org.id)}
                >
                  <Text style={styles.switchOptionText}>{org.name}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.switchNoOptions}>No linked profiles</Text>
            )}
            <TouchableOpacity
              style={styles.switchCloseButton}
              onPress={() => setSwitchModalVisible(false)}
            >
              <Text style={styles.switchCloseText}>Close</Text>
            </TouchableOpacity>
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
    marginBottom: 3,
  },
  position: {
    fontSize: 16,
    color: '#888',
  },
  section: {
    marginBottom: 40,
  },
  sectionBusiness: {
    marginTop: -25,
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

  // Switch Profile Modal Styles
  switchModalContent: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
  },
  switchModalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  switchOption: {
    width: '100%',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  switchOptionText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
  },
  switchNoOptions: {
    color: '#aaa',
    fontSize: 16,
    marginBottom: 20,
  },
  switchCloseButton: {
    backgroundColor: '#D40000',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginTop: 20,
  },
  switchCloseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});