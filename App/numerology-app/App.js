import React, { useState, useEffect } from 'react';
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
  Platform,
  LayoutAnimation,
  UIManager,
  KeyboardAvoidingView, 
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const API_URL = 'https://numerology-1mv3.onrender.com';

const NumberCard = ({ iconName, label, value }) => (
  <View style={styles.numberCard}>
    <Ionicons name={iconName} size={32} color="#0891b2" />
    <Text style={styles.numberCardLabel}>{label}</Text>
    <Text style={styles.numberCardValue}>{value}</Text>
  </View>
);

export default function App() {
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [birthdateString, setBirthdateString] = useState('');
  const [formattedBirthdate, setFormattedBirthdate] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);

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

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
  }, [prediction, error]);

  const handleReset = () => {
    setName('');
    setBirthdate(new Date());
    setBirthdateString('');
    setFormattedBirthdate('');
    setVehicleNo('');
    setPhoneNo('');
    setCityName('');
    setGender('');
    setEmployeeNo('');
    setPrediction(null);
    setError(null);
  }

  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || birthdate;
    setShowDatePicker(Platform.OS === 'ios');
    setBirthdate(currentDate);

    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    setBirthdateString(`${year}-${month}-${day}`);

    setFormattedBirthdate(currentDate.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    }));
  };

  const handlePrediction = async () => {
    if (!name || !birthdateString) {
      Alert.alert('Missing Information', 'Please enter your full name and birthdate to continue.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    const requestBody = { name, birthdate: birthdateString, vehicle_no: vehicleNo, phone_no: phoneNo, city_name: cityName, gender, employee_no: employeeNo };

    try {
      const response = await fetch(`${API_URL}/predict_career_path`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to get a prediction.');
      }
      const data = await response.json();
      setPrediction(data.predicted_career_path);
      setNumerologyNumbers(data.numerology_numbers);
      setPersonalSummary(data.personal_summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderForm = () => (
    <View style={styles.formCard}>
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={[styles.input, focusedInput === 'name' && styles.inputFocused]}
        placeholder="e.g., Anika Sharma" value={name} onChangeText={setName}
        onFocus={() => setFocusedInput('name')} onBlur={() => setFocusedInput(null)}
      />

      <Text style={styles.label}>Birthdate</Text>
      <TouchableOpacity onPress={() => setShowDatePicker(true)} style={[styles.input, { justifyContent: 'center' }]}>
        <Text style={styles.dateText}>{formattedBirthdate || 'Select your birthdate'}</Text>
      </TouchableOpacity>
      {showDatePicker && <DateTimePicker value={birthdate} mode="date" display="default" onChange={handleDateChange} />}

      <Text style={styles.label}>Gender (Optional)</Text>
      <View style={styles.genderContainer}>
        {['Male', 'Female', 'Other'].map(g => (
          <TouchableOpacity key={g} style={[styles.genderButton, gender === g && styles.genderButtonSelected]} onPress={() => setGender(g)}>
            <Text style={[styles.genderButtonText, gender === g && styles.genderButtonTextSelected]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <Text style={styles.label}>Phone Number (Optional)</Text>
      <TextInput
        style={[styles.input, focusedInput === 'phone' && styles.inputFocused]}
        placeholder="e.g., 9876543210" value={phoneNo} onChangeText={setPhoneNo}
        onFocus={() => setFocusedInput('phone')} onBlur={() => setFocusedInput(null)}
        keyboardType="numeric"
      />

      <Text style={styles.label}>City Name (Optional)</Text>
      <TextInput
        style={[styles.input, focusedInput === 'city' && styles.inputFocused]}
        placeholder="e.g., Bengaluru" value={cityName} onChangeText={setCityName}
        onFocus={() => setFocusedInput('city')} onBlur={() => setFocusedInput(null)}
      />

      <Text style={styles.label}>Employee Number (Optional)</Text>
      <TextInput
        style={[styles.input, focusedInput === 'employee' && styles.inputFocused]}
        placeholder="e.g., E12345" value={employeeNo} onChangeText={setEmployeeNo}
        onFocus={() => setFocusedInput('employee')} onBlur={() => setFocusedInput(null)}
      />

      <TouchableOpacity style={styles.button} onPress={handlePrediction} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reveal My Path</Text>}
      </TouchableOpacity>
    </View>
  );

  const renderResults = () => (
    <View style={styles.predictionCard}>
      <Text style={styles.resultTitle}>Your Predicted Career Path Is</Text>
      <Text style={styles.predictionText}>{prediction}</Text>

      {personalSummary && (
          <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Personal Summary</Text>
              <Text style={styles.summaryText}>{personalSummary}</Text>
          </View>
      )}

      <View style={styles.numbersGrid}>
        <NumberCard iconName="compass-outline" label="Life Path" value={numerologyNumbers.life_path} />
        <NumberCard iconName="finger-print-outline" label="Expression" value={numerologyNumbers.expression} />
        <NumberCard iconName="heart-outline" label="Soul Urge" value={numerologyNumbers.soul_urge} />
        <NumberCard iconName="person-outline" label="Personality" value={numerologyNumbers.personality} />
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Ionicons name="refresh-outline" size={20} color="#fff" />
          <Text style={styles.resetButtonText}>Start New Reading</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={['#f0f9ff', '#e0f2fe']} style={styles.safeArea}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* 2. Wrap the ScrollView in KeyboardAvoidingView */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
              <Ionicons name="sparkles-outline" size={40} color="#0ea5e9" />
              {/* Title changed here */}
              <Text style={styles.title}>Sankyasutram</Text>
              <Text style={styles.subtitle}>Discover your path through the wisdom of numbers.</Text>
            </View>
            
            {isLoading && <ActivityIndicator size="large" color="#0369a1" style={{ marginVertical: 40 }} />}
            {error && <Text style={styles.errorText}>{error}</Text>}
            
            {prediction ? renderResults() : renderForm()}

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}


const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flexGrow: 1, padding: 24, alignItems: 'center' },
  header: { 
    alignItems: 'center', 
    marginBottom: 32, 
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'android' ? 24 : 0, // 3. Added margin for Android status bar
  },
  title: { fontSize: 36, fontWeight: 'bold', color: '#1e293b', marginTop: 8, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#475569', textAlign: 'center', marginTop: 8, lineHeight: 24 },
  formCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 24,
    padding: 24,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
  },
  label: { fontSize: 16, fontWeight: '600', color: '#334155', marginBottom: 10 },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1e293b',
    marginBottom: 20,
    transition: 'border-color 0.3s',
  },
  inputFocused: { borderColor: '#0ea5e9' },
  dateText: { fontSize: 16, color: '#1e293b' },
  genderContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  genderButton: {
    flex: 1, paddingVertical: 12, borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 10,
    alignItems: 'center', marginHorizontal: 4, backgroundColor: '#f8fafc'
  },
  genderButtonSelected: { borderColor: '#0ea5e9', backgroundColor: '#f0f9ff' },
  genderButtonText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  genderButtonTextSelected: { color: '#0369a1' },
  button: {
    backgroundColor: '#0369a1', borderRadius: 12, paddingVertical: 18, alignItems: 'center', marginTop: 10,
    flexDirection: 'row', justifyContent: 'center', shadowColor: '#0369a1',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8,
  },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  errorText: {
    color: '#be123c', fontSize: 16, textAlign: 'center', fontWeight: '500',
    backgroundColor: '#ffe4e6', padding: 16, borderRadius: 12, width: '100%'
  },
  predictionCard: {
    width: '100%', backgroundColor: '#ffffff', padding: 24, borderRadius: 24,
    shadowColor: '#1e293b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1,
    shadowRadius: 20, elevation: 10,
  },
  resultTitle: { fontSize: 18, fontWeight: '600', color: '#475569', textAlign: 'center', marginBottom: 8 },
  predictionText: { fontSize: 32, fontWeight: 'bold', color: '#0369a1', textAlign: 'center', marginBottom: 24, lineHeight: 40 },
  summaryContainer: { marginVertical: 16, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  summaryTitle: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 10, textAlign: 'center' },
  summaryText: { fontSize: 15, color: '#475569', textAlign: 'justify', lineHeight: 24 },
  numbersGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16,
    paddingTop: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9'
  },
  numberCard: {
    width: '48%', backgroundColor: '#f0fdfa', borderRadius: 16, padding: 16,
    alignItems: 'center', marginBottom: 12,
  },
  numberCardLabel: { fontSize: 14, fontWeight: '600', color: '#155e75', marginTop: 8 },
  numberCardValue: { fontSize: 32, fontWeight: 'bold', color: '#0891b2', marginTop: 4 },
  resetButton: {
    backgroundColor: '#0ea5e9', borderRadius: 12, paddingVertical: 16, alignItems: 'center',
    marginTop: 24, flexDirection: 'row', justifyContent: 'center',
  },
  resetButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});