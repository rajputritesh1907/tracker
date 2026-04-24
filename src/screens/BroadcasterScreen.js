import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import * as Location from 'expo-location';
import socket from '../config/socket';
import InfoCard from '../components/InfoCard';
import { MapPin, Radio, Power, Navigation, ShieldCheck, Zap, Crosshair } from 'lucide-react-native';

const BroadcasterScreen = ({ onBack }) => {
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const locationSubscription = useRef(null);

  useEffect(() => {
    socket.connect();
    
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
      socket.disconnect();
    };
  }, []);

  const startBroadcasting = async () => {
    setLoading(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Please enable location permissions to broadcast.');
      setLoading(false);
      return;
    }

    setIsBroadcasting(true);
    setLoading(false);

    locationSubscription.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,
        distanceInterval: 1,
      },
      (newLocation) => {
        setLocation(newLocation);
        updateSocket(newLocation);
      }
    );
  };

  const stopBroadcasting = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    setIsBroadcasting(false);
    
    // Notify server that we are offline
    socket.emit('update_location', {
      userId: 'user1',
      status: 'offline'
    });
  };

  const updateSocket = (loc) => {
    const { latitude, longitude, speed, heading } = loc.coords;
    socket.emit('update_location', {
      userId: 'user1',
      latitude,
      longitude,
      speed: speed ? (speed * 3.6).toFixed(1) : 0,
      heading,
      status: 'online'
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Broadcaster Mode</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <View style={[styles.pulseContainer, isBroadcasting && styles.pulseActive]}>
            <Radio color={isBroadcasting ? "#10b981" : "#475569"} size={60} />
          </View>
          <Text style={[styles.statusText, isBroadcasting && styles.statusActive]}>
            {isBroadcasting ? 'LIVE BROADCASTING' : 'IDLE'}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Navigation color="#94a3b8" size={20} />
            <Text style={styles.infoLabel}>Your Location Visibility</Text>
          </View>
          <Text style={styles.infoValue}>
            {isBroadcasting ? 'Visible to Viewers' : 'Private'}
          </Text>
          
          {isBroadcasting && location && (
            <View style={styles.statsGrid}>
              <InfoCard 
                icon={Zap}
                label="Speed"
                value={(location.coords.speed * 3.6).toFixed(1)}
                unit="km/h"
                color="#10b981"
              />
              <InfoCard 
                icon={Crosshair}
                label="Accuracy"
                value={location.coords.accuracy.toFixed(0)}
                unit="m"
                color="#3b82f6"
              />
            </View>
          )}
        </View>

        <View style={styles.safetyNotice}>
          <ShieldCheck color="#10b981" size={18} />
          <Text style={styles.safetyText}>Socket.io + MongoDB mode active.</Text>
        </View>

        <TouchableOpacity 
          style={[styles.mainButton, isBroadcasting ? styles.stopButton : styles.startButton]} 
          onPress={isBroadcasting ? stopBroadcasting : startBroadcasting}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Power color="#fff" size={24} style={{ marginRight: 10 }} />
              <Text style={styles.buttonText}>
                {isBroadcasting ? 'Stop Broadcasting' : 'Start Broadcasting'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  backText: { color: '#3b82f6', fontSize: 16, fontWeight: '600' },
  content: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'space-between' },
  statusContainer: { alignItems: 'center', marginTop: 40 },
  pulseContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 2, borderColor: '#334155' },
  pulseActive: { borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)' },
  statusText: { fontSize: 18, fontWeight: '800', color: '#475569', letterSpacing: 2 },
  statusActive: { color: '#10b981' },
  infoCard: { width: '100%', backgroundColor: '#1e293b', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#334155' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoLabel: { color: '#94a3b8', marginLeft: 8, fontSize: 14 },
  infoValue: { color: '#f8fafc', fontSize: 24, fontWeight: '700', marginBottom: 20 },
  statsGrid: { flexDirection: 'row', gap: 15 },
  statBox: { flex: 1, backgroundColor: '#0f172a', padding: 15, borderRadius: 16 },
  statLabel: { color: '#64748b', fontSize: 12, marginBottom: 4 },
  statValue: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  unit: { fontSize: 12, fontWeight: '400', color: '#94a3b8' },
  safetyNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: 12, borderRadius: 12, width: '100%', justifyContent: 'center' },
  safetyText: { color: '#10b981', fontSize: 12, marginLeft: 8, fontWeight: '500' },
  mainButton: { width: '100%', height: 65, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  startButton: { backgroundColor: '#10b981' },
  stopButton: { backgroundColor: '#ef4444' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});

export default BroadcasterScreen;
