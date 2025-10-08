import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  Dimensions,
  Alert 
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { icons } from '@/constants';
import CustomButton from './CustomButton';

const { width, height } = Dimensions.get('window');

interface MapSelectorProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelect: (location: { latitude: number; longitude: number; address: string }) => void;
  initialLocation?: { latitude: number; longitude: number } | null;
}

const MapSelector = ({ visible, onClose, onLocationSelect, initialLocation }: MapSelectorProps) => {
  const mapRef = useRef<MapView>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(
    initialLocation || null
  );
  const [mapRegion, setMapRegion] = useState<Region>({
    latitude: initialLocation?.latitude || 9.0054, // Addis Ababa default
    longitude: initialLocation?.longitude || 38.7636,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  useEffect(() => {
    if (initialLocation) {
      setSelectedLocation(initialLocation);
      setMapRegion({
        ...initialLocation,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  }, [initialLocation]);

  const handleMapPress = (event: any) => {
    const { coordinate } = event.nativeEvent;
    setSelectedLocation(coordinate);
  };

  const handleConfirm = async () => {
    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location on the map');
      return;
    }

    try {
      // Reverse geocode to get address from coordinates
      const address = await reverseGeocode(selectedLocation.latitude, selectedLocation.longitude);
      
      onLocationSelect({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        address: address,
      });
      onClose();
    } catch (error) {
      console.error('Error getting address:', error);
      // Fallback to coordinates if geocoding fails
      onLocationSelect({
        ...selectedLocation,
        address: `Location (${selectedLocation.latitude.toFixed(4)}, ${selectedLocation.longitude.toFixed(4)})`,
      });
      onClose();
    }
  };

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    // You can use Google Geocoding API or expo-location for reverse geocoding
    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    }

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      );
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        return data.results[0].formatted_address;
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
    
    return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  };

  const goToCurrentLocation = async () => {
    // You can implement current location detection here
    // For now, let's use a default location
    const defaultLocation = {
      latitude: 9.0054,
      longitude: 38.7636,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    };
    
    setMapRegion(defaultLocation);
    setSelectedLocation({ latitude: defaultLocation.latitude, longitude: defaultLocation.longitude });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Select Location on Map</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            region={mapRegion}
            onRegionChangeComplete={setMapRegion}
            onPress={handleMapPress}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {selectedLocation && (
              <Marker
                coordinate={selectedLocation}
                image={icons.pin}
              />
            )}
          </MapView>

          {/* Center Marker */}
          <View style={styles.centerMarker}>
            <View style={styles.markerPin} />
          </View>

          {/* Current Location Button */}
          <TouchableOpacity style={styles.currentLocationButton} onPress={goToCurrentLocation}>
            <Text style={styles.currentLocationText}>📍</Text>
          </TouchableOpacity>
        </View>

        {/* Selected Location Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            {selectedLocation 
              ? `Selected: ${selectedLocation.latitude.toFixed(4)}, ${selectedLocation.longitude.toFixed(4)}`
              : 'Tap on the map to select a location'
            }
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <CustomButton
            title="Cancel"
            onPress={onClose}
            bgVariant="outline"
            style={styles.cancelButton}
          />
          <CustomButton
            title="Confirm Location"
            onPress={handleConfirm}
            style={styles.confirmButton}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Jakarta-SemiBold',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 20,
    color: '#6B7280',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centerMarker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -40,
    alignItems: 'center',
  },
  markerPin: {
    width: 40,
    height: 40,
    backgroundColor: 'transparent',
  },
  currentLocationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'white',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentLocationText: {
    fontSize: 20,
  },
  infoContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f44336',
  },
  confirmButton: {
    flex: 2,
  },
});

export default MapSelector;