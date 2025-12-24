import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function HelpSupport() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        const savedEmail = await AsyncStorage.getItem('userEmail');

        if (savedName) setName(savedName);
        if (savedEmail) setEmail(savedEmail);
      } catch (e) {
        console.error(e);
      }
    };
    loadData();
  }, []);

  const handleSubmit = () => {
    if (!comment.trim()) {
      Alert.alert('Error', 'Please describe your issue');
      return;
    }

    const subject = encodeURIComponent(`Support Request from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${comment}`
    );

    const mailtoUrl = `mailto:cfarhat@farhatlm.com?subject=${subject}&body=${body}`;

    Linking.openURL(mailtoUrl).catch(() => {
      Alert.alert('Error', 'Unable to open email client');
    });

    setSubmitted(true);
    setComment('');
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <Text style={styles.thankYouText}>
          Your submission has been received. We will be in contact with you shortly.
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => setSubmitted(false)}>
          <Text style={styles.backButtonText}>Back to Help & Support</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            editable={false}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            editable={false}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Comment</Text>
          <TextInput
            style={[styles.input, styles.commentInput]}
            value={comment}
            onChangeText={setComment}
            placeholder="Describe Your Issue Here"
            placeholderTextColor="#aaa"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            comment.trim() ? styles.submitButtonActive : styles.submitButtonInactive,
          ]}
          onPress={handleSubmit}
          disabled={!comment.trim()}
        >
          <Text
            style={[
              styles.submitButtonText,
              comment.trim() ? styles.submitButtonTextActive : styles.submitButtonTextInactive,
            ]}
          >
            Submit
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
    padding: 20,
  },
  formContainer: {
    flex: 1,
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
  commentInput: {
    height: 150,
    paddingTop: 15,
  },
  submitButton: {
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 40,
  },
  submitButtonInactive: {
    borderWidth: 2,
    borderColor: '#D40000',
    backgroundColor: 'transparent',
  },
  submitButtonActive: {
    backgroundColor: '#D40000',
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  submitButtonTextInactive: {
    color: '#D40000',
  },
  submitButtonTextActive: {
    color: '#fff',
  },
  thankYouText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  backButton: {
    backgroundColor: '#D40000',
    padding: 15,
    borderRadius: 30,
    marginTop: 40,
    alignSelf: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});