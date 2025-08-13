import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  SafeAreaView, 
  ScrollView,
  Animated,
  Easing
} from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';


const API_URL = 'https://numerology-1mv3.onrender.com';


SplashScreen.preventAutoHideAsync();

export default function App() {
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [cityName, setCityName] = useState('');
  const [gender, setGender] = useState('');
  const [employeeNo, setEmployeeNo] = useState('');

  const [prediction, setPrediction] = useState(null);
  const [personalSummary, setPersonalSummary] = useState(null);
  const [numerologyNumbers, setNumerologyNumbers] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Animated values for dynamic effects
  const resultOpacity = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Load the custom 'Montserrat' font
  const [fontsLoaded] = useFonts({
    'Montserrat-Regular': require('./assets/fonts/Montserrat-Regular.ttf'),
    'Montserrat-SemiBold': require('./assets/fonts/Montserrat-SemiBold.ttf'),
    'Montserrat-Bold': require('./assets/fonts/Montserrat-Bold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Handle result card fade-in animation
  useEffect(() => {
    if (prediction) {
      Animated.timing(resultOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    } else {
      resultOpacity.setValue(0);
    }
  }, [prediction]);

  // Handle pulsing animation for loading text
  useEffect(() => {
    if (isLoading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1); // Reset the animation when not loading
    }
  }, [isLoading]);

  const handlePrediction = async () => {
    if (!name || !birthdate) {
      Alert.alert('Validation Error', 'Please enter your full name and birthdate.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPrediction(null);
    setPersonalSummary(null);
    setNumerologyNumbers(null);

    const requestBody = {
      name,
      birthdate,
      vehicle_no: vehicleNo,
      phone_no: phoneNo,
      city_name: cityName,
      gender,
      employee_no: employeeNo,
    };

    try {
      const response = await fetch(`${API_URL}/predict_career_path`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to get a prediction from the API.');
      }

      const data = await response.json();
      setPrediction(data.predicted_career_path);
      setNumerologyNumbers(data.numerology_numbers);
      setPersonalSummary(data.personal_summary);

    } catch (err) {
      console.error(err);
      setError('An error occurred. Please check the server connection and your inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!fontsLoaded) {
    return null; // Keep splash screen visible until fonts are loaded
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Numerology Predictor</Text>
          <Text style={styles.subtitle}>Discover your destiny through numbers.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Details</Text>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Jane Doe"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#a1a1aa"
          />

          <Text style={styles.label}>Birthdate</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={birthdate}
            onChangeText={setBirthdate}
            placeholderTextColor="#a1a1aa"
          />
          
          <Text style={styles.label}>Vehicle No (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., AB-12-C-1234"
            value={vehicleNo}
            onChangeText={setVehicleNo}
            placeholderTextColor="#a1a1aa"
          />

          <Text style={styles.label}>Phone No (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 9876543210"
            value={phoneNo}
            onChangeText={setPhoneNo}
            placeholderTextColor="#a1a1aa"
          />
          
          <Text style={styles.label}>City Name (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Bengaluru"
            value={cityName}
            onChangeText={setCityName}
            placeholderTextColor="#a1a1aa"
          />

          <Text style={styles.label}>Gender (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Male / Female"
            value={gender}
            onChangeText={setGender}
            placeholderTextColor="#a1a1aa"
          />
          
          <Text style={styles.label}>Employee No (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., E12345"
            value={employeeNo}
            onChangeText={setEmployeeNo}
            placeholderTextColor="#a1a1aa"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handlePrediction}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Calculating...' : 'Get Prediction'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Prediction Results Display */}
        {isLoading && (
          <Animated.View style={[styles.resultContainer, { transform: [{ scale: pulseAnim }] }]}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Fetching your destiny...</Text>
          </Animated.View>
        )}

        {error && (
          <View style={[styles.resultContainer, styles.errorBox]}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {prediction && (
          <Animated.View style={[styles.resultContainer, styles.resultCard, { opacity: resultOpacity }]}>
            <Text style={styles.resultTitle}>Predicted Career Path</Text>
            <Text style={styles.predictionText}>{prediction}</Text>
            
            {personalSummary && (
                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Personal Summary</Text>
                    <Text style={styles.summaryText}>{personalSummary}</Text>
                </View>
            )}

            <View style={styles.numbersContainer}>
              <Text style={styles.numbersText}>
                Life Path: {numerologyNumbers.life_path}, Expression: {numerologyNumbers.expression},
                Soul Urge: {numerologyNumbers.soul_urge}, Personality: {numerologyNumbers.personality}
              </Text>
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#eef2ff',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    alignItems: 'center',
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontFamily: 'Montserrat-Bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    color: '#6b7280',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontFamily: 'Montserrat-Bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Montserrat-SemiBold',
    color: '#4b5563',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    color: '#1f2937',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Montserrat-Bold',
  },
  resultContainer: {
    marginTop: 32,
    width: '100%',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: 'Montserrat-SemiBold',
    color: '#6366f1',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 8,
  },
  resultTitle: {
    fontSize: 20,
    fontFamily: 'Montserrat-SemiBold',
    color: '#374151',
    marginBottom: 10,
    textAlign: 'center',
  },
  predictionText: {
    fontSize: 28,
    fontFamily: 'Montserrat-Bold',
    color: '#6366f1',
    textAlign: 'center',
    marginBottom: 16,
  },
  summaryContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: 'Montserrat-SemiBold',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  summaryText: {
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    color: '#4b5563',
    textAlign: 'justify',
    lineHeight: 22,
  },
  numbersContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  numbersText: {
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  }
});
