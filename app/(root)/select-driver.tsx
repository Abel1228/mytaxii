import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from "expo-router";
import CustomButton from "@/components/CustomButton";
import DriverCard from "@/components/DriverCard";
import RideLayout from "@/components/RideLayout";
import { useDriverStore, useLocationStore } from "@/store";
import { MarkerData } from "@/types/type";

// Mock driver data for Ethiopia
const MOCK_DRIVERS: MarkerData[] = [
  {
    id: 1,
    latitude: 9.0054,
    longitude: 38.7636,
    title: "Alex T.",
    profile_image_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    car_image_url: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=150",
    car_seats: 4,
    rating: 4.8,
    first_name: "Alex",
    last_name: "Tesfaye",
    time: 5,
    price: "120"
  },
  {
    id: 2,
    latitude: 9.0154,
    longitude: 38.7736,
    title: "Meron A.",
    profile_image_url: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150",
    car_image_url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=150",
    car_seats: 4,
    rating: 4.9,
    first_name: "Meron",
    last_name: "Abebe",
    time: 3,
    price: "150"
  },
  {
    id: 3,
    latitude: 8.9954,
    longitude: 38.7536,
    title: "Dawit K.",
    profile_image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    car_image_url: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=150",
    car_seats: 6,
    rating: 4.7,
    first_name: "Dawit",
    last_name: "Kebede",
    time: 7,
    price: "180"
  }
];

const SelectDriver = () => {
  const { packageId, estimatedPrice } = useLocalSearchParams();
  const { drivers, selectedDriver, setSelectedDriver, setDrivers } = useDriverStore();
  const { userAddress, destinationAddress } = useLocationStore();
  const [selectedPackage, setSelectedPackage] = useState<any>(null);

  useEffect(() => {
    // Set mock drivers
    setDrivers(MOCK_DRIVERS);
    
    // In real app, fetch drivers based on package type and location
  }, []);

  const handleConfirmRide = () => {
    if (selectedDriver) {
      router.push({
        pathname: "/book-ride",
        params: { 
          packageId: packageId as string,
          driverId: selectedDriver.toString() 
        }
      });
    }
  };

  const selectedDriverInfo = drivers.find(driver => driver.id === selectedDriver);

  return (
    <RideLayout title="Choose Your Driver" snapPoints={["75%", "90%"]}>
      {/* Ride Summary */}
      <View style={styles.rideSummary}>
        <Text style={styles.summaryTitle}>Ride Summary</Text>
        <View style={styles.route}>
          <Text style={styles.location} numberOfLines={1}>
            🟢 {userAddress || "Pickup"}
          </Text>
          <Text style={styles.location} numberOfLines={1}>
            🔴 {destinationAddress || "Destination"}
          </Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Estimated Price:</Text>
          <Text style={styles.price}>ETB {estimatedPrice}</Text>
        </View>
      </View>

      {/* Available Drivers */}
      <Text style={styles.driversTitle}>Available Drivers ({drivers.length})</Text>
      
      <FlatList
        data={drivers}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <DriverCard
            item={item}
            selected={selectedDriver!}
            setSelected={() => setSelectedDriver(item.id!)}
          />
        )}
        ListFooterComponent={() => (
          <View style={styles.footer}>
            {selectedDriverInfo && (
              <View style={styles.selectedDriverInfo}>
                <Text style={styles.selectedText}>
                  Selected: {selectedDriverInfo.title} • {selectedDriverInfo.time} min away
                </Text>
              </View>
            )}
            <CustomButton
              title={selectedDriver ? "Confirm Ride" : "Select a Driver"}
              onPress={handleConfirmRide}
              disabled={!selectedDriver}
            />
          </View>
        )}
      />
    </RideLayout>
  );
};

const styles = StyleSheet.create({
  rideSummary: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontFamily: 'Jakarta-SemiBold',
    marginBottom: 12,
    color: '#1f2937',
  },
  route: {
    marginBottom: 12,
  },
  location: {
    fontSize: 14,
    fontFamily: 'Jakarta-Regular',
    color: '#4b5563',
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
    color: '#6b7280',
  },
  price: {
    fontSize: 18,
    fontFamily: 'Jakarta-Bold',
    color: '#059669',
  },
  driversTitle: {
    fontSize: 18,
    fontFamily: 'Jakarta-SemiBold',
    marginBottom: 16,
    color: '#1f2937',
  },
  footer: {
    marginTop: 20,
  },
  selectedDriverInfo: {
    backgroundColor: '#dbeafe',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  selectedText: {
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
    color: '#1e40af',
    textAlign: 'center',
  },
});

export default SelectDriver;