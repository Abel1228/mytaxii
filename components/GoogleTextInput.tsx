import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, Text, Image, StyleSheet, ImageSourcePropType, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import MapSelector from './MapSelector';

// Define types for the Google Places API responses
interface GooglePlacesAutocompletePrediction {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
  terms?: Array<{ value: string }>;
}

interface GooglePlacesDetailsResponse {
  result: {
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    formatted_address?: string;
    address_components?: any[];
  };
  status: string;
}

interface GooglePlacesAutocompleteResponse {
  predictions: GooglePlacesAutocompletePrediction[];
  status: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  formatted_address?: string;
}

interface GoogleTextInputProps {
  icon?: ImageSourcePropType;
  initialLocation?: string;
  placeholder?: string;
  containerStyle?: object;
  textInputBackgroundColor?: string;
  handlePress: (location: { latitude: number; longitude: number; address: string }) => void;
  autoSetCurrentLocation?: boolean; // New prop to auto-set current location
}

const GoogleTextInput = ({ 
  icon, 
  initialLocation, 
  placeholder = "Search locations",
  handlePress,
  autoSetCurrentLocation = false, // Default to false for backward compatibility
}: GoogleTextInputProps) => {
  const [query, setQuery] = useState<string>(initialLocation || '');
  const [predictions, setPredictions] = useState<GooglePlacesAutocompletePrediction[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [showMapSelector, setShowMapSelector] = useState(false);
  const [hasAutoSetLocation, setHasAutoSetLocation] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  // Get user's current location and auto-set if enabled
  useEffect(() => {
    const getUserLocation = async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('Location permission denied');
          setLocationLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;
        setUserLocation({ latitude, longitude });
        console.log('User location:', { latitude, longitude });

        // Auto-set current location if enabled and no initial location provided
        if (autoSetCurrentLocation && !initialLocation && !hasAutoSetLocation) {
          await setCurrentLocationAsInitial(latitude, longitude);
        }
      } catch (error) {
        console.log('Error getting location:', error);
      } finally {
        setLocationLoading(false);
      }
    };

    getUserLocation();
  }, [autoSetCurrentLocation, initialLocation, hasAutoSetLocation]);

  // Function to set current location as initial
  const setCurrentLocationAsInitial = async (latitude: number, longitude: number) => {
    try {
      // Reverse geocode to get address
      const addressResponse = await Location.reverseGeocodeAsync({
        latitude,
        longitude
      });

      if (addressResponse.length > 0) {
        const address = addressResponse[0];
        const addressText = `${address.name || ''} ${address.street || ''}, ${address.city || ''}, ${address.region || ''}`.trim();
        
        const locationData: LocationData = {
          latitude,
          longitude,
          address: addressText || 'Current Location',
          formatted_address: addressText,
        };

        console.log('📍 Auto-setting current location:', locationData);
        
        // Update the input text
        setQuery(addressText || 'Current Location');
        
        // Call the parent handler with the current location
        handlePress(locationData);
        
        // Mark as auto-set to prevent repeated calls
        setHasAutoSetLocation(true);
      }
    } catch (error) {
      console.error('Error setting current location:', error);
    }
  };

  const searchPlaces = async (searchText: string) => {
    if (!searchText || searchText.length < 2) {
      setPredictions([]);
      setShowPredictions(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error('Google Maps API key is missing');
        setIsLoading(false);
        return;
      }

      // Use user's current location if available, otherwise use broader Ethiopia search
      let locationParams = '';
      if (userLocation) {
        locationParams = `&location=${userLocation.latitude},${userLocation.longitude}&radius=50000`; // 50km around user
      } else {
        // Fallback to Ethiopia if no location available
        locationParams = `&components=country:et`;
      }

      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?` +
        `input=${encodeURIComponent(searchText)}` +
        `&key=${apiKey}` +
        `&types=geocode` +
        `${locationParams}` +
        `&language=en`;

      console.log('Searching for:', searchText);
      
      const response = await fetch(url);
      const data: GooglePlacesAutocompleteResponse = await response.json();
      
      console.log('API Response status:', data.status);
      console.log('Predictions found:', data.predictions?.length);
      
      if (data.predictions && data.status === 'OK') {
        setPredictions(data.predictions);
        setShowPredictions(true);
      } else {
        console.log('No predictions found. Status:', data.status);
        setPredictions([]);
        setShowPredictions(true); // Show empty state
      }
    } catch (error) {
      console.error('Error fetching places:', error);
      setPredictions([]);
      setShowPredictions(true); // Show empty state even on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextChange = (text: string) => {
    setQuery(text);
    
    // If user starts typing, mark that they're manually changing the location
    if (text && hasAutoSetLocation) {
      setHasAutoSetLocation(false);
    }
    
    // Debounce the API calls
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    if (text.length >= 2) {
      setIsLoading(true);
      timeoutRef.current = setTimeout(() => {
        searchPlaces(text);
      }, 300) as unknown as number;
    } else {
      setPredictions([]);
      setShowPredictions(false);
      setIsLoading(false);
    }
  };

  const handlePredictionPress = async (prediction: GooglePlacesAutocompletePrediction) => {
    console.log('Prediction selected:', prediction.description);
    
    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error('Google Maps API key is missing');
        return;
      }

      // Get detailed place information
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?` +
        `place_id=${prediction.place_id}` +
        `&key=${apiKey}` +
        `&fields=geometry,formatted_address,address_components`
      );
      
      const data: GooglePlacesDetailsResponse = await response.json();
      
      if (data.result && data.result.geometry && data.status === 'OK') {
        const location: LocationData = {
          latitude: data.result.geometry.location.lat,
          longitude: data.result.geometry.location.lng,
          address: prediction.description,
          formatted_address: data.result.formatted_address,
        };
        
        console.log('📍 Location details:', location);
        
        // Call the parent handler with the selected location
        handlePress(location);
        
        // Update the input text with the selected location
        setQuery(prediction.description);
        setPredictions([]);
        setShowPredictions(false);
        setHasAutoSetLocation(false); // User manually selected a location
      } else {
        console.log('Failed to get location details');
      }
    } catch (error) {
      console.error('Error fetching place details:', error);
    }
  };

  const handleInputFocus = () => {
    if (query.length >= 2 && predictions.length > 0) {
      setShowPredictions(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding predictions to allow for item selection
    setTimeout(() => {
      setShowPredictions(false);
    }, 200);
  };

  const clearSearch = () => {
    setQuery('');
    setPredictions([]);
    setShowPredictions(false);
    setHasAutoSetLocation(false);
  };

  const getCurrentLocation = async () => {
    try {
      setIsLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      
      // Reverse geocode to get address
      const addressResponse = await Location.reverseGeocodeAsync({
        latitude,
        longitude
      });

      if (addressResponse.length > 0) {
        const address = addressResponse[0];
        const addressText = `${address.name || ''} ${address.street || ''}, ${address.city || ''}, ${address.region || ''}`.trim();
        
        const locationData: LocationData = {
          latitude,
          longitude,
          address: addressText || 'Current Location',
          formatted_address: addressText,
        };

        console.log('📍 Current location:', locationData);
        handlePress(locationData);
        setQuery(addressText || 'Current Location');
        setHasAutoSetLocation(true);
      }
    } catch (error) {
      console.error('Error getting current location:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMapSelection = (location: { latitude: number; longitude: number; address: string }) => {
    handlePress(location);
    setQuery(location.address);
    setShowMapSelector(false);
    setHasAutoSetLocation(false); // User manually selected from map
  };

  return (
    <View style={styles.container}>
      {icon && <Image source={icon} style={styles.icon} />}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          value={query}
          onChangeText={handleTextChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          returnKeyType="search"
          autoCorrect={true}
          autoCapitalize="words"
          spellCheck={true}
        />
        
        {isLoading && (
          <ActivityIndicator size="small" color="#3B82F6" style={styles.loadingIndicator} />
        )}
        
        {query.length > 0 && !isLoading && (
          <TouchableOpacity style={styles.clearButton} onPress={clearSearch}>
            <Text style={styles.clearText}>×</Text>
          </TouchableOpacity>
        )}

        {/* Location Buttons */}
        <View style={styles.locationButtons}>
          <TouchableOpacity style={styles.currentLocationButton} onPress={getCurrentLocation}>
            <Text style={styles.currentLocationText}>📍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.mapSelectorButton} onPress={() => setShowMapSelector(true)}>
            <Text style={styles.mapSelectorText}>🗺️</Text>
          </TouchableOpacity>
        </View>
        
        {showPredictions && (
          <View style={styles.predictionsContainer}>
            <FlatList
              data={predictions}
              keyExtractor={(item) => item.place_id}
              style={styles.predictionsList}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.predictionItem}
                  onPress={() => handlePredictionPress(item)}
                >
                  <Text style={styles.predictionText}>{item.description}</Text>
                  {item.structured_formatting?.secondary_text && (
                    <Text style={styles.secondaryText}>
                      {item.structured_formatting.secondary_text}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyComponent}>
                  <Text style={styles.emptyText}>No locations found</Text>
                  <Text style={styles.emptySubText}>
                    Try different spelling or search for broader area
                  </Text>
                  <TouchableOpacity 
                    style={styles.useCurrentLocationButton}
                    onPress={getCurrentLocation}
                  >
                    <Text style={styles.useCurrentLocationText}>Use Current Location</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.useMapButton}
                    onPress={() => setShowMapSelector(true)}
                  >
                    <Text style={styles.useMapText}>Select on Map</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          </View>
        )}
      </View>

      {/* Map Selector Modal */}
      <MapSelector
        visible={showMapSelector}
        onClose={() => setShowMapSelector(false)}
        onLocationSelect={handleMapSelection}
        initialLocation={userLocation || undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    minHeight: 60,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 8,
    tintColor: "#3B82F6",
  },
  inputContainer: {
    flex: 1,
    position: 'relative',
  },
  textInput: {
    backgroundColor: "#fff",
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingRight: 80, // Space for buttons
  },
  loadingIndicator: {
    position: 'absolute',
    right: 50,
    top: 12,
  },
  clearButton: {
    position: 'absolute',
    right: 50,
    top: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationButtons: {
    flexDirection: 'row',
    position: 'absolute',
    right: 10,
    top: 12,
    gap: 8,
  },
  currentLocationButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapSelectorButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentLocationText: {
    fontSize: 16,
  },
  mapSelectorText: {
    fontSize: 16,
  },
  clearText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  predictionsContainer: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    maxHeight: 250,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  predictionsList: {
    flex: 1,
  },
  predictionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  predictionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  secondaryText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  emptyComponent: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptySubText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 12,
  },
  useCurrentLocationButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },
  useCurrentLocationText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  useMapButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  useMapText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default GoogleTextInput;