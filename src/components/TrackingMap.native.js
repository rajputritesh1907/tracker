import React from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { View, StyleSheet } from 'react-native';
import { Navigation2 } from 'lucide-react-native';

const TrackingMap = ({ mapRef, myLocation, targetLocation, mapStyle }) => {
  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={{
        latitude: myLocation?.latitude || 0,
        longitude: myLocation?.longitude || 0,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      customMapStyle={mapStyle}
    >
      {myLocation && (
        <Marker
          coordinate={{ latitude: myLocation.latitude, longitude: myLocation.longitude }}
          title="You"
        >
          <View style={styles.myMarker}><View style={styles.markerCore} /></View>
        </Marker>
      )}

      {targetLocation && (
        <Marker
          coordinate={{ latitude: targetLocation.latitude, longitude: targetLocation.longitude }}
          title="User 1"
        >
          <View style={styles.targetMarker}>
            <Navigation2 
              color="#fff" 
              size={20} 
              style={{ transform: [{ rotate: `${targetLocation.heading || 0}deg` }] }} 
            />
          </View>
        </Marker>
      )}

      {myLocation && targetLocation && (
        <Polyline
          coordinates={[
            { latitude: myLocation.latitude, longitude: myLocation.longitude },
            { latitude: targetLocation.latitude, longitude: targetLocation.longitude }
          ]}
          strokeColor="#3b82f6"
          strokeWidth={3}
          lineDashPattern={[5, 5]}
        />
      )}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: { width: '100%', height: '100%' },
  myMarker: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(59, 130, 246, 0.3)', justifyContent: 'center', alignItems: 'center' },
  markerCore: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#3b82f6', borderWidth: 2, borderColor: '#fff' },
  targetMarker: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' }
});

export default TrackingMap;
