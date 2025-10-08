import { useState, useEffect } from "react";
import { 
  SafeAreaView, 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  Alert,
  ScrollView,
  Modal,
  TextInput
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { useLocationStore } from "@/store";
import { icons } from "@/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MapSelector from "@/components/MapSelector"; // Import the MapSelector

interface CustomDestination {
  id: string;
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

const Rides = () => {
  const router = useRouter();
  const { setUserLocation, setDestinationLocation, userLatitude, userLongitude } = useLocationStore();
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [currentAddress, setCurrentAddress] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customDestinations, setCustomDestinations] = useState<CustomDestination[]>([]);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showMapSelector, setShowMapSelector] = useState<boolean>(false);
  const [newDestinationName, setNewDestinationName] = useState<string>("");
  const [newDestinationAddress, setNewDestinationAddress] = useState<string>("");
  const [selectedCoordinates, setSelectedCoordinates] = useState<{latitude: number; longitude: number} | null>(null);

  useEffect(() => {
    requestLocationPermission();
    loadCustomDestinations();
  }, []);

  const loadCustomDestinations = async () => {
    try {
      const savedDestinations = await AsyncStorage.getItem('customDestinations');
      if (savedDestinations) {
        setCustomDestinations(JSON.parse(savedDestinations));
      }
    } catch (error) {
      console.error("Error loading custom destinations:", error);
    }
  };

  const saveCustomDestinations = async (destinations: CustomDestination[]) => {
    try {
      await AsyncStorage.setItem('customDestinations', JSON.stringify(destinations));
      setCustomDestinations(destinations);
    } catch (error) {
      console.error("Error saving custom destinations:", error);
    }
  };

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
    router.push("/find-ride");
  };

  const handleQuickRide = (destination: CustomDestination | string) => {
    if (typeof destination === 'string') {
      // Handle predefined destinations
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
    } else {
      // Handle custom destination - ensure coordinates exist
      if (destination.latitude && destination.longitude) {
        setDestinationLocation({
          address: destination.address,
          latitude: destination.latitude,
          longitude: destination.longitude
        });
        router.push("/find-ride");
      } else {
        Alert.alert("Error", "This destination doesn't have valid coordinates. Please add it again.");
      }
    }
  };

  const handleMapSelection = (location: { latitude: number; longitude: number; address: string }) => {
    setNewDestinationAddress(location.address);
    setSelectedCoordinates({ latitude: location.latitude, longitude: location.longitude });
    setShowMapSelector(false);
  };

  const handleAddCustomDestination = async () => {
    if (!newDestinationName.trim()) {
      Alert.alert("Error", "Please enter a name for your destination");
      return;
    }

    if (!newDestinationAddress.trim()) {
      Alert.alert("Error", "Please select a location on the map");
      return;
    }

    try {
      const newDestination: CustomDestination = {
        id: Date.now().toString(),
        name: newDestinationName.trim(),
        address: newDestinationAddress.trim(),
        latitude: selectedCoordinates?.latitude,
        longitude: selectedCoordinates?.longitude
      };

      const updatedDestinations = [...customDestinations, newDestination];
      await saveCustomDestinations(updatedDestinations);
      
      // Reset form
      setNewDestinationName("");
      setNewDestinationAddress("");
      setSelectedCoordinates(null);
      setShowAddModal(false);
      
      Alert.alert("Success", "Custom destination added!");
    } catch (error) {
      console.error("Error adding custom destination:", error);
      Alert.alert("Error", "Failed to add destination. Please try again.");
    }
  };

  const handleDeleteCustomDestination = (id: string) => {
    Alert.alert(
      "Delete Destination",
      "Are you sure you want to delete this destination?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            const updatedDestinations = customDestinations.filter(dest => dest.id !== id);
            await saveCustomDestinations(updatedDestinations);
          }
        }
      ]
    );
  };

  const predefinedDestinations = ["Airport", "City Center", "Mercato"];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}  
        contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Moon Ride</Text>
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
            <Text style={styles.cardTitle}>Book here</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.destinationButton}
            onPress={handleSelectDestination}
          >
            <Image source={icons.search} style={styles.searchIcon} />
            <Text style={styles.destinationButtonText}>
              Where to?
            </Text>
            <Image source={icons.chevronRight} style={styles.chevronIcon} />
          </TouchableOpacity>

          {/* Quick Destinations */}
          <View style={styles.quickHeader}>
            <Text style={styles.quickTitle}>Quick destinations</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.addButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {/* Predefined Destinations */}
          <View style={styles.quickDestinations}>
            {predefinedDestinations.map((destination) => (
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

          {/* Custom Destinations */}
          {customDestinations.length > 0 && (
            <>
              <Text style={styles.customTitle}>Your Saved Places</Text>
              <View style={styles.customDestinations}>
                {customDestinations.map((destination) => (
                  <TouchableOpacity 
                    key={destination.id}
                    style={styles.customDestinationItem}
                    onPress={() => handleQuickRide(destination)}
                    onLongPress={() => handleDeleteCustomDestination(destination.id)}
                  >
                    <View style={styles.customDestinationInfo}>
                      <Image source={icons.star} style={styles.customIcon} />
                      <View style={styles.customTextContainer}>
                        <Text style={styles.customName}>{destination.name}</Text>
                        <Text style={styles.customAddress} numberOfLines={1}>
                          {destination.address}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDeleteCustomDestination(destination.id)}
                    >
                      <Text style={styles.deleteText}>×</Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Add Custom Destination Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Custom Destination</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Work, Home, Gym"
                value={newDestinationName}
                onChangeText={setNewDestinationName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Location</Text>
              <TouchableOpacity 
                style={styles.mapSelectorButton}
                onPress={() => setShowMapSelector(true)}
              >
                <Image source={icons.map} style={styles.mapIcon} />
                <View style={styles.mapSelectorTextContainer}>
                  <Text style={styles.mapSelectorLabel}>Select on Map</Text>
                  {newDestinationAddress ? (
                    <Text style={styles.mapSelectorAddress} numberOfLines={1}>
                      {newDestinationAddress}
                    </Text>
                  ) : (
                    <Text style={styles.mapSelectorPlaceholder}>
                      Tap to choose location
                    </Text>
                  )}
                </View>
                <Image source={icons.chevronRight} style={styles.chevronIcon} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[
                styles.saveButton,
                (!newDestinationName.trim() || !newDestinationAddress.trim()) && styles.saveButtonDisabled
              ]}
              onPress={handleAddCustomDestination}
              disabled={!newDestinationName.trim() || !newDestinationAddress.trim()}
            >
              <Text style={styles.saveButtonText}>Save Destination</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Map Selector Modal */}
      <MapSelector
        visible={showMapSelector}
        onClose={() => setShowMapSelector(false)}
        onLocationSelect={handleMapSelection}
        initialLocation={userLatitude && userLongitude ? 
          { latitude: userLatitude, longitude: userLongitude } : 
          undefined
        }
      />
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
  quickHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  addButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  quickDestinations: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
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
  customTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  customDestinations: {
    gap: 8,
  },
  customDestinationItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 8,
  },
  customDestinationInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  customIcon: {
    width: 16,
    height: 16,
    marginRight: 12,
    tintColor: "#F59E0B",
  },
  customTextContainer: {
    flex: 1,
  },
  customName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  customAddress: {
    fontSize: 12,
    color: "#6B7280",
  },
  deleteButton: {
    padding: 4,
  },
  deleteText: {
    fontSize: 18,
    color: "#EF4444",
    fontWeight: "bold",
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 24,
    color: "#6B7280",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  mapSelectorButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  mapIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
    tintColor: "#3B82F6",
  },
  mapSelectorTextContainer: {
    flex: 1,
  },
  mapSelectorLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 2,
  },
  mapSelectorAddress: {
    fontSize: 12,
    color: "#10B981",
  },
  mapSelectorPlaceholder: {
    fontSize: 12,
    color: "#6B7280",
  },
  saveButton: {
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  saveButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default Rides;