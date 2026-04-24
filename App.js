import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, LogBox } from 'react-native';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import BroadcasterScreen from './src/screens/BroadcasterScreen';
import ViewerScreen from './src/screens/ViewerScreen';

// Ignore specific warnings for demo purposes if needed
LogBox.ignoreLogs(['Setting a timer']);

export default function App() {
  const [role, setRole] = useState(null);

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
  };

  const handleBack = () => {
    setRole(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {!role && <RoleSelectionScreen onSelectRole={handleRoleSelect} />}
      
      {role === 'broadcaster' && <BroadcasterScreen onBack={handleBack} />}
      
      {role === 'viewer' && <ViewerScreen onBack={handleBack} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
});
