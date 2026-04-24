import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TrackingMap = ({ targetLocation }) => {
  return (
    <View style={styles.webMapFallback}>
      <Text style={styles.webMapText}>Map View is optimized for Mobile.</Text>
      <Text style={styles.webMapSubtext}>To see the real-time map, please run on Android or iOS.</Text>
      {targetLocation && (
        <View style={styles.webLocationCard}>
          <Text style={styles.webLocationTitle}>Live Coordinates (User 1)</Text>
          <Text style={styles.webLocationValue}>Lat: {targetLocation.latitude.toFixed(4)}</Text>
          <Text style={styles.webLocationValue}>Lng: {targetLocation.longitude.toFixed(4)}</Text>
          <Text style={styles.webLocationValue}>Speed: {targetLocation.speed} km/h</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  webMapFallback: {
    flex: 1,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: '100%',
    height: '100%',
  },
  webMapText: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  webMapSubtext: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  webLocationCard: {
    marginTop: 30,
    backgroundColor: '#0f172a',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    width: '80%',
    maxWidth: 400,
  },
  webLocationTitle: {
    color: '#10b981',
    fontWeight: '700',
    marginBottom: 10,
  },
  webLocationValue: {
    color: '#f8fafc',
    fontFamily: 'monospace',
    fontSize: 14,
    marginBottom: 4,
  }
});

export default TrackingMap;
