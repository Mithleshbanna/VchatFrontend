import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Modal,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width, height } = Dimensions.get('window');

const API_URL = 'http://10.197.147.112:3000/api/users/register';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState(''); // 'success' or 'error'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [shakeAnimation] = useState(new Animated.Value(0));

  const startShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 100, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 100, easing: Easing.linear, useNativeDriver: true })
    ]).start();
  };

  const showErrorAlert = (message) => {
    setAlertType('error');
    setAlertMessage(message);
    setShowAlert(true);
    startShake();
  };

  const showSuccessAlert = (message) => {
    setAlertType('success');
    setAlertMessage(message);
    setShowAlert(true);
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword || !age) {
      showErrorAlert('Please fill all fields');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showErrorAlert('Please enter a valid email address');
      return;
    }

    // Password confirmation validation
    if (password !== confirmPassword) {
      showErrorAlert('Passwords do not match');
      return;
    }

    // Age validation
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      showErrorAlert('Please enter a valid age');
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(API_URL, { name, email, password, age: ageNum });
      
      showSuccessAlert('🎉 Registration Successful!');
      
      // Clear form
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setAge('');
      
      // Navigate to login after a short delay to show the success message
      setTimeout(() => {
        navigation.navigate('Login');
      }, 1500);
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      showErrorAlert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAlertClose = () => {
    setShowAlert(false);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Background decorative elements */}
        <View style={styles.circle1}></View>
        <View style={styles.circle2}></View>
        <View style={styles.circle3}></View>
        
        <View style={styles.logoContainer}>
          <View style={styles.logoBackground}>
            <Image 
              source={{ uri: 'https://cdn-icons-png.flaticon.com/512/5087/5087579.png' }} 
              style={styles.logo}
            />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join VChat today!</Text>
        </View>

        <Animated.View style={[styles.formContainer, { transform: [{ translateX: shakeAnimation }] }]}>
          <View style={styles.inputContainer}>
            <Icon name="person" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              placeholder="Full Name"
              placeholderTextColor="#999"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="email" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              placeholder="Email Address"
              placeholderTextColor="#999"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#999"
              style={styles.input}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity 
              onPress={() => setShowPassword(!showPassword)}
              style={styles.visibilityToggle}
            >
              <Icon 
                name={showPassword ? "visibility" : "visibility-off"} 
                size={20} 
                color="#888" 
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock-outline" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              placeholder="Confirm Password"
              placeholderTextColor="#999"
              style={styles.input}
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity 
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={styles.visibilityToggle}
            >
              <Icon 
                name={showConfirmPassword ? "visibility" : "visibility-off"} 
                size={20} 
                color="#888" 
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Icon name="cake" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              placeholder="Age"
              placeholderTextColor="#999"
              style={styles.input}
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, isLoading && styles.buttonDisabled]} 
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <Text style={styles.buttonText}>Creating Account...</Text>
            ) : (
              <Text style={styles.buttonText}>Register</Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Custom SweetAlert-style Modal */}
      <Modal
        transparent={true}
        visible={showAlert}
        animationType="fade"
        onRequestClose={handleAlertClose}
      >
        <View style={styles.alertOverlay}>
          <View style={[
            styles.alertContainer, 
            alertType === 'success' ? styles.alertSuccess : styles.alertError
          ]}>
            <View style={styles.alertIcon}>
              {alertType === 'success' ? (
                <Icon name="check-circle" size={50} color="#4CAF50" />
              ) : (
                <Icon name="error" size={50} color="#F44336" />
              )}
            </View>
            
            <Text style={styles.alertTitle}>
              {alertType === 'success' ? 'Success!' : 'Oops!'}
            </Text>
            
            <Text style={styles.alertMessage}>{alertMessage}</Text>
            
            <TouchableOpacity 
              style={[
                styles.alertButton, 
                alertType === 'success' ? styles.alertButtonSuccess : styles.alertButtonError
              ]}
              onPress={handleAlertClose}
            >
              <Text style={styles.alertButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  // Background decorative elements
  circle1: {
    position: 'absolute',
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: 'rgba(110, 69, 226, 0.1)',
    top: -width * 0.2,
    left: -width * 0.1,
  },
  circle2: {
    position: 'absolute',
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: 'rgba(136, 211, 206, 0.15)',
    top: height * 0.1,
    right: -width * 0.1,
  },
  circle3: {
    position: 'absolute',
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: 'rgba(110, 69, 226, 0.08)',
    bottom: height * 0.05,
    left: -width * 0.05,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#6E45E2',
    shadowColor: '#6E45E2',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  logo: {
    width: 70,
    height: 70,
    tintColor: 'white',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
  },
  formContainer: {
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    marginBottom: 20,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  visibilityToggle: {
    padding: 5,
  },
  button: {
    backgroundColor: '#6E45E2',
    padding: 18,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#6E45E2',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#888',
  },
  footerLink: {
    color: '#6E45E2',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  // Alert styles
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  alertSuccess: {
    borderTopWidth: 4,
    borderTopColor: '#4CAF50',
  },
  alertError: {
    borderTopWidth: 4,
    borderTopColor: '#F44336',
  },
  alertIcon: {
    marginBottom: 16,
  },
  alertTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    color: '#555',
    lineHeight: 22,
  },
  alertButton: {
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 25,
    minWidth: 100,
  },
  alertButtonSuccess: {
    backgroundColor: '#4CAF50',
  },
  alertButtonError: {
    backgroundColor: '#F44336',
  },
  alertButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
});