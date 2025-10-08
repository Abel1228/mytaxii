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

// Package type mapping for display
const PACKAGE_DISPLAY_NAMES = {
  basic: "Basic Ride",
  premium: "Premium Ride", 
  luxury: "Luxury Ride"
};

const SelectDriver = () => {
  const { packageId, packageType, estimatedPrice, distance, duration } = useLocalSearchParams();
  const { drivers, selectedDriver, setSelectedDriver, setDrivers } = useDriverStore();
  const { userAddress, destinationAddress } = useLocationStore();

  useEffect(() => {
    // Set mock drivers when component mounts
    setDrivers(MOCK_DRIVERS);
    
    console.log('Select Driver Screen Loaded:', {
      packageId,
      packageType, 
      estimatedPrice,
      distance,
      duration
    });
  }, []);

  const handleConfirmRide = () => {
    if (selectedDriver) {
      const selectedDriverInfo = drivers.find(driver => driver.id === selectedDriver);
      
      console.log('Ride confirmed:', {
        package: packageType,
        price: estimatedPrice,
        driver: selectedDriverInfo?.title,
        from: userAddress,
        to: destinationAddress
      });

      router.push({
        pathname: "/book-ride",
        params: { 
          packageId: packageId as string,
          packageType: packageType as string,
          estimatedPrice: estimatedPrice as string,
          distance: distance as string,
          duration: duration as string,
          driverId: selectedDriver.toString(),
          driverName: selectedDriverInfo?.title || 'Driver'
        }
      });
    }
  };

  const selectedDriverInfo = drivers.find(driver => driver.id === selectedDriver);
  const packageDisplayName = PACKAGE_DISPLAY_NAMES[packageType as keyof typeof PACKAGE_DISPLAY_NAMES] || packageType;

  return (
    <RideLayout title="Choose Your Driver" snapPoints={["75%", "90%"]}>
      {/* Ride Summary */}
      <View style={styles.rideSummary}>
        <Text style={styles.summaryTitle}>Ride Summary</Text>
        
        {/* Package Info */}
        <View style={styles.packageInfo}>
          <Text style={styles.packageName}>{packageDisplayName}</Text>
          <Text style={styles.packagePrice}>ETB {estimatedPrice}</Text>
        </View>

        {/* Route Info */}
        <View style={styles.route}>
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.pickupDot]} />
            <Text style={styles.locationText} numberOfLines={1}>
              {userAddress || "Pickup location"}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.destinationDot]} />
            <Text style={styles.locationText} numberOfLines={1}>
              {destinationAddress || "Destination"}
            </Text>
          </View>
        </View>

        {/* Distance & Duration */}
        <View style={styles.distanceDuration}>
          <Text style={styles.distanceDurationText}>
            {distance} km • {duration} min
          </Text>
        </View>
         <CustomButton
              title={selectedDriver ? "Confirm Ride" : "Select a Driver"}
              onPress={handleConfirmRide}
              disabled={!selectedDriver}
            />
      </View>

      {/* Available Drivers */}
      <View style={styles.driversHeader}>
        <Text style={styles.driversTitle}>Available Drivers</Text>
        <Text style={styles.driversCount}>({drivers.length})</Text>
      </View>
      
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
                <Text style={styles.selectedSubText}>
                  {selectedDriverInfo.car_seats} seats • ⭐ {selectedDriverInfo.rating}
                </Text>
              </View>
            )}
            
           
            
            {/* Back to Packages Option */}
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>← Choose Different Package</Text>
            </TouchableOpacity>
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
  packageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  packageName: {
    fontSize: 16,
    fontFamily: 'Jakarta-SemiBold',
    color: '#3b82f6',
  },
  packagePrice: {
    fontSize: 18,
    fontFamily: 'Jakarta-Bold',
    color: '#059669',
  },
  route: {
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  pickupDot: {
    backgroundColor: '#10b981',
  },
  destinationDot: {
    backgroundColor: '#ef4444',
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Jakarta-Regular',
    color: '#4b5563',
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: '#d1d5db',
    marginLeft: 4,
    marginBottom: 8,
  },
  distanceDuration: {
    marginTop: 8,
  },
  distanceDurationText: {
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
    color: '#6b7280',
  },
  driversHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  driversTitle: {
    fontSize: 18,
    fontFamily: 'Jakarta-SemiBold',
    color: '#1f2937',
  },
  driversCount: {
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
    color: '#6b7280',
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
    marginBottom: 4,
  },
  selectedSubText: {
    fontSize: 12,
    fontFamily: 'Jakarta-Regular',
    color: '#374151',
  },
  backButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
    color: '#6b7280',
  },
});

// Add TouchableOpacity import at the top
import { TouchableOpacity } from 'react-native';

export default SelectDriver;