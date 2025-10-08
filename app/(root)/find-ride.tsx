import CustomButton from "@/components/CustomButton";
import GoogleTextInput from "@/components/GoogleTextInput";
import MapSelector from "@/components/MapSelector";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { useLocationStore } from "@/store";
import { router } from "expo-router";
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FindRide = () => {
  const {
    userAddress,
    destinationAddress,
    setDestinationLocation,
    setUserLocation,
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
  } = useLocationStore();

  const [showMapSelector, setShowMapSelector] = useState<'from' | 'to' | null>(null);

  const handleFindRide = () => {
    if (userAddress && destinationAddress) {
      // router.push("/confirm-ride");
       router.push("/select-package");
    } else {
      Alert.alert(
        "Missing Information",
        "Please select both pickup and destination locations",
        [{ text: "OK" }]
      );
    }
  };

  // Safe function to get initial location for map selector
  const getInitialLocationForMap = (type: 'from' | 'to') => {
    if (type === 'from' && userLatitude && userLongitude) {
      return { latitude: userLatitude, longitude: userLongitude };
    }
    if (type === 'to' && destinationLatitude && destinationLongitude) {
      return { latitude: destinationLatitude, longitude: destinationLongitude };
    }
    // Return user location as fallback, or undefined if no location available
    if (userLatitude && userLongitude) {
      return { latitude: userLatitude, longitude: userLongitude };
    }
    return undefined;
  };

  return (
    <RideLayout title="Ride">
      {/* From Location - User's Current Location */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>From</Text>
          <TouchableOpacity 
            style={styles.mapButton}
            onPress={() => setShowMapSelector('from')}
          >
            <Text style={styles.mapButtonText}>Select on Map</Text>
          </TouchableOpacity>
        </View>
        <GoogleTextInput
          icon={icons.target}
          initialLocation={userAddress || "Use my current location"}
          containerStyle={styles.inputContainer}
          textInputBackgroundColor="#f5f5f5"
          handlePress={(location) => setUserLocation(location)}
          autoSetCurrentLocation={true}
        />
      </View>

      {/* To Location - Destination */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>To</Text>
          <TouchableOpacity 
            style={styles.mapButton}
            onPress={() => setShowMapSelector('to')}
          >
            <Text style={styles.mapButtonText}>Select on Map</Text>
          </TouchableOpacity>
        </View>
        <GoogleTextInput
          icon={icons.map}
          initialLocation={destinationAddress || "Enter destination"}
          containerStyle={styles.inputContainer}
          textInputBackgroundColor="#f5f5f5"
          handlePress={(location) => setDestinationLocation(location)}
          autoSetCurrentLocation={false}
        />
      </View>

      {/* Map Selector Modal */}
      <MapSelector
        visible={showMapSelector !== null}
        onClose={() => setShowMapSelector(null)}
        onLocationSelect={(location) => {
          if (showMapSelector === 'from') {
            setUserLocation(location);
          } else if (showMapSelector === 'to') {
            setDestinationLocation(location);
          }
          setShowMapSelector(null);
        }}
        initialLocation={showMapSelector ? getInitialLocationForMap(showMapSelector) : undefined}
      />

      {/* Find Button */}
      <CustomButton
        title="Find Now"
        onPress={handleFindRide}
        style={styles.findButton}
      />
    </RideLayout>
  );
};

const styles = StyleSheet.create({
  section: {
    marginVertical: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
  },
  mapButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  mapButtonText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Jakarta-Medium',
  },
  inputContainer: {
    backgroundColor: "#f5f5f5",
  },
  findButton: {
    marginTop: 20,
  },
});

export default FindRide;