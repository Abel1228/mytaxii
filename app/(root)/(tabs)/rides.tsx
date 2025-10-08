import { useState, useEffect } from "react";
import { 
  SafeAreaView, 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  Alert,
  ScrollView
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { useLocationStore } from "@/store";
import { icons } from "@/constants";

const Rides = () => {
  const router = useRouter();
  const { setUserLocation, setDestinationLocation } = useLocationStore();
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [currentAddress, setCurrentAddress] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setHasPermission(false);
        setIsLoading(false);
        Alert.alert(
          "Permission Required",
          "Location permission is needed to find rides near you.",
          [{ text: "OK" }]
        );
        return;
      }

      setHasPermission(true);
      await getCurrentLocation();
    } catch (error) {
      console.error("Error requesting location permission:", error);
      setHasPermission(false);
      setIsLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setIsLoading(true);
      let location = await Location.getCurrentPositionAsync({});
      
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const userLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: `${address[0].name}, ${address[0].city || address[0].region}`
      };

      setUserLocation(userLocation);
      setCurrentAddress(userLocation.address);
      setIsLoading(false);
    } catch (error) {
      console.error("Error getting location:", error);
      setIsLoading(false);
      Alert.alert("Error", "Failed to get your current location");
    }
  };

  const handleSelectDestination = () => {
    // Navigate to destination selection screen
     router.push("/find-ride");
  };

  const handleQuickRide = (destination: string) => {
    // Set predefined destination and navigate
    const quickDestinations = {
      "Airport": { latitude: 8.992, longitude: 38.799, address: "Bole International Airport" },
      "City Center": { latitude: 9.022, longitude: 38.746, address: "Addis Ababa City Center" },
      "Mercato": { latitude: 9.030, longitude: 38.740, address: "Mercato Market" }
    };

    const destinationData = quickDestinations[destination as keyof typeof quickDestinations];
    if (destinationData) {
      setDestinationLocation(destinationData);
       router.push("/find-ride");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}  
      contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Book a Ride</Text>
          <Text style={styles.subtitle}>Get where you need to go</Text>
        </View>

        {/* Current Location Card */}
        <View style={styles.locationCard}>
          <View style={styles.cardHeader}>
            <Image source={icons.location} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Your Location</Text>
          </View>
          
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Getting your location...</Text>
            </View>
          ) : hasPermission ? (
            <View style={styles.locationInfo}>
              <Text style={styles.addressText} numberOfLines={2}>
                {currentAddress || "Location not available"}
              </Text>
              <TouchableOpacity 
                style={styles.refreshButton}
                onPress={getCurrentLocation}
              >
                <Image source={icons.refresh} style={styles.refreshIcon} />
                <Text style={styles.refreshText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.permissionContainer}>
              <Text style={styles.permissionText}>
                Location permission required
              </Text>
              <TouchableOpacity 
                style={styles.permissionButton}
                onPress={requestLocationPermission}
              >
                <Text style={styles.permissionButtonText}>Allow Location</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Destination Selection */}
        <View style={styles.destinationCard}>
          <View style={styles.cardHeader}>
            <Image source={icons.point} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Where to?</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.destinationButton}
            onPress={handleSelectDestination}
          >
            <Image source={icons.search} style={styles.searchIcon} />
            <Text style={styles.destinationButtonText}>
              Select drop-off location
            </Text>
            <Image source={icons.chevronRight} style={styles.chevronIcon} />
          </TouchableOpacity>

          {/* Quick Destinations */}
          <Text style={styles.quickTitle}>Quick destinations</Text>
          <View style={styles.quickDestinations}>
            {["Airport", "City Center", "Mercato"].map((destination) => (
              <TouchableOpacity 
                key={destination}
                style={styles.quickButton}
                onPress={() => handleQuickRide(destination)}
              >
                <Image source={icons.car} style={styles.quickIcon} />
                <Text style={styles.quickText}>{destination}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ride Options Preview */}
        <View style={styles.rideOptionsCard}>
          <Text style={styles.rideOptionsTitle}>Available Rides</Text>
          <View style={styles.rideOptions}>
            <View style={styles.rideOption}>
              <Image source={icons.car} style={styles.rideIcon} />
              <View style={styles.rideInfo}>
                <Text style={styles.rideName}>Standard</Text>
                <Text style={styles.ridePrice}>ETB 120</Text>
              </View>
              <Text style={styles.rideTime}>5 min</Text>
            </View>
            <View style={styles.rideOption}>
              <Image source={icons.car} style={styles.rideIcon} />
              <View style={styles.rideInfo}>
                <Text style={styles.rideName}>Comfort</Text>
                <Text style={styles.ridePrice}>ETB 180</Text>
              </View>
              <Text style={styles.rideTime}>7 min</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
  flexGrow: 1,
  paddingBottom: 40,
},
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  locationCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  destinationCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: "center",
  },
  loadingText: {
    color: "#6B7280",
    fontSize: 14,
  },
  locationInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addressText: {
    fontSize: 16,
    color: "#1F2937",
    flex: 1,
    marginRight: 12,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  refreshIcon: {
    width: 16,
    height: 16,
    tintColor: "#FFFFFF",
    marginRight: 4,
  },
  refreshText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "500",
  },
  permissionContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  permissionText: {
    color: "#6B7280",
    fontSize: 14,
    marginBottom: 12,
  },
  permissionButton: {
    backgroundColor: "#10B981",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  destinationButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  searchIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
    tintColor: "#6B7280",
  },
  destinationButtonText: {
    flex: 1,
    fontSize: 16,
    color: "#6B7280",
  },
  chevronIcon: {
    width: 16,
    height: 16,
    tintColor: "#6B7280",
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  quickDestinations: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickButton: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  quickIcon: {
    width: 20,
    height: 20,
    marginBottom: 4,
  },
  quickText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
  },
  rideOptionsCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  rideOptionsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
  },
  rideOptions: {
    gap: 12,
  },
  rideOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 12,
  },
  rideIcon: {
    width: 32,
    height: 32,
    marginRight: 12,
  },
  rideInfo: {
    flex: 1,
  },
  rideName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  ridePrice: {
    fontSize: 14,
    color: "#10B981",
    fontWeight: "600",
  },
  rideTime: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
});

export default Rides;