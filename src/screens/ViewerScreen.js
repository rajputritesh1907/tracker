import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import socket from '../config/socket';
import InfoCard from '../components/InfoCard';
import TrackingMap from '../components/TrackingMap';
import { getDistance } from 'geolib';
import { Map as MapIcon, Clock, Navigation2, Info, ChevronLeft, Zap, Ruler } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const ViewerScreen = ({ onBack }) => {
  const [targetLocation, setTargetLocation] = useState(null);
  const [myLocation, setMyLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [eta, setEta] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);

  useEffect(() => {
    let myLocSub;

    const setupTracking = async () => {
      // Connect to Socket
      socket.connect();
      socket.emit('join_tracking', 'user1');

      // 1. Get my location permissions
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        return;
      }

      // 2. Track my location
      myLocSub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (loc) => {
          setMyLocation(loc.coords);
        }
      );

      // 3. Listen to Socket updates
      socket.on('location_updated', (data) => {
        if (data && data.status === 'online') {
          setTargetLocation(data);
          setLoading(false);
        } else {
          setTargetLocation(null);
          setLoading(false);
        }
      });
      
      setLoading(false);
    };

    setupTracking();

    return () => {
      if (myLocSub) myLocSub.remove();
      socket.off('location_updated');
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (myLocation && targetLocation) {
      const dist = getDistance(
        { latitude: myLocation.latitude, longitude: myLocation.longitude },
        { latitude: targetLocation.latitude, longitude: targetLocation.longitude }
      );
      setDistance(dist);

      const speedKmh = parseFloat(targetLocation.speed) || 0;
      if (speedKmh > 2) {
        const timeHours = (dist / 1000) / speedKmh;
        const timeMinutes = Math.round(timeHours * 60);
        setEta(timeMinutes);
      } else {
        setEta(null);
      }
    }
  }, [myLocation, targetLocation]);

  const centerMap = () => {
    if (myLocation && targetLocation && mapRef.current) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: myLocation.latitude, longitude: myLocation.longitude },
          { latitude: targetLocation.latitude, longitude: targetLocation.longitude }
        ],
        {
          edgePadding: { top: 100, right: 100, bottom: 250, left: 100 },
          animated: true,
        }
      );
    }
  };

  return (
    <View style={styles.container}>
      <TrackingMap 
        mapRef={mapRef}
        myLocation={myLocation}
        targetLocation={targetLocation}
        mapStyle={mapStyle}
      />

      <SafeAreaView style={styles.overlay}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.circleBtn}><ChevronLeft color="#fff" size={24} /></TouchableOpacity>
          <View style={styles.statusBadge}>
            <View style={[styles.dot, targetLocation ? styles.dotGreen : styles.dotRed]} />
            <Text style={styles.statusBadgeText}>{targetLocation ? 'USER 1 LIVE' : 'USER 1 OFFLINE'}</Text>
          </View>
          <TouchableOpacity onPress={centerMap} style={styles.circleBtn}><MapIcon color="#fff" size={20} /></TouchableOpacity>
        </View>

        <View style={styles.bottomCard}>
          <View style={styles.statsGrid}>
            <InfoCard 
              icon={Ruler}
              label="Distance"
              value={distance > 1000 ? (distance / 1000).toFixed(2) : distance}
              unit={distance > 1000 ? "km" : "m"}
              color="#3b82f6"
            />
            <InfoCard 
              icon={Clock}
              label="Arrival"
              value={eta ? eta : 'Static'}
              unit={eta ? "min" : ""}
              color="#10b981"
            />
            <InfoCard 
              icon={Zap}
              label="Speed"
              value={targetLocation?.speed || 0}
              unit="km/h"
              color="#f59e0b"
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const mapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#17263c" }] }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  map: { width: width, height: height },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'space-between', pointerEvents: 'box-none' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, alignItems: 'center', pointerEvents: 'auto' },
  circleBtn: { width: 45, height: 45, borderRadius: 23, backgroundColor: 'rgba(30, 41, 59, 0.9)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(30, 41, 59, 0.9)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  dotGreen: { backgroundColor: '#10b981' },
  dotRed: { backgroundColor: '#ef4444' },
  statusBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  bottomCard: { backgroundColor: 'rgba(30, 41, 59, 0.95)', margin: 20, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', pointerEvents: 'auto' },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  myMarker: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(59, 130, 246, 0.3)', justifyContent: 'center', alignItems: 'center' },
  markerCore: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#3b82f6', borderWidth: 2, borderColor: '#fff' },
  targetMarker: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' }
});

export default ViewerScreen;
