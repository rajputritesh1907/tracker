import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { Radio, Eye, MapPin } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const RoleSelectionScreen = ({ onSelectRole }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>TrackMe</Text>
          <Text style={styles.subtitle}>Choose your mode to get started</Text>
        </View>

        <View style={styles.cardsContainer}>
          <TouchableOpacity 
            style={[styles.card, styles.broadcasterCard]} 
            onPress={() => onSelectRole('broadcaster')}
          >
            <View style={styles.iconContainer}>
              <MapPin color="#10b981" size={40} />
            </View>
            <Text style={styles.cardTitle}>Broadcaster</Text>
            <Text style={styles.cardDescription}>Share your live location and speed with others.</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Real-time sharing</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.card, styles.viewerCard]} 
            onPress={() => onSelectRole('viewer')}
          >
            <View style={styles.iconContainer}>
              <Eye color="#3b82f6" size={40} />
            </View>
            <Text style={styles.cardTitle}>Viewer</Text>
            <Text style={styles.cardDescription}>Track a broadcaster's location, speed, and ETA.</Text>
            <View style={styles.badgeBlue}>
              <Text style={styles.badgeText}>Live Map View</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#f8fafc',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 8,
  },
  cardsContainer: {
    gap: 20,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  broadcasterCard: {
    borderLeftWidth: 6,
    borderLeftColor: '#10b981',
  },
  viewerCard: {
    borderLeftWidth: 6,
    borderLeftColor: '#3b82f6',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  badge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  badgeBlue: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  badgeText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '600',
  }
});

export default RoleSelectionScreen;
