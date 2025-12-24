import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export default function LanguageSelection() {
  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Language</Text>
        <TextInput
          style={styles.input}
          value="English"
          editable={false}  // Not editable for now
          placeholderTextColor="#fff"
        />
      </View>

      <Text style={styles.noteText}>
        Additional languages coming soon...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
  noteText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
  },
});