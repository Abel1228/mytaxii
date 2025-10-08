import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { formatTime } from "@/lib/utils";
import { useDriverStore, useLocationStore } from "@/store";
import { useUser } from "@clerk/clerk-expo";
import { useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";

const BookRide = () => {
  const { user } = useUser();
  const { userAddress, destinationAddress } = useLocationStore();
  const { drivers, selectedDriver } = useDriverStore();
  
  // Get data from package and driver selection
  const { 
    packageId, 
    packageType, 
    estimatedPrice, 
    distance, 
    duration,
    driverId,
    driverName 
  } = useLocalSearchParams();
  
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Package type display names
  const PACKAGE_DISPLAY_NAMES = {
    basic: "Basic Ride",
    premium: "Premium Ride", 
    luxury: "Luxury Ride"
  };

  // Safe filtering with fallback - use driverId from params or selectedDriver from store
  const currentDriverId = driverId ? parseInt(driverId as string) : selectedDriver;
  const driverDetails = drivers?.filter(
    (driver) => driver.id === currentDriverId
  )?.[0];

  // If no driver is selected or drivers data is not loaded
  if (!drivers || drivers.length === 0) {
    return (
      <RideLayout title="Book Ride">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading driver information...</Text>
        </View>
      </RideLayout>
    );
  }

  if (!currentDriverId || !driverDetails) {
    return (
      <RideLayout title="Book Ride">
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No driver selected</Text>
          <Text style={styles.errorSubtext}>
            Please go back and select a driver first
          </Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </RideLayout>
    );
  }

  const handlePayment = () => {
    if (!cardNumber || !expiryDate || !cvv) {
      Alert.alert("Error", "Please fill in all payment details");
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        "Payment Successful!",
        `Your ${PACKAGE_DISPLAY_NAMES[packageType as keyof typeof PACKAGE_DISPLAY_NAMES] || packageType} ride with ${driverDetails?.title} has been confirmed!`,
        [
          {
            text: "OK",
            onPress: () => {
              console.log("Ride booked successfully", {
                package: packageType,
                price: estimatedPrice,
                driver: driverDetails.title,
                from: userAddress,
                to: destinationAddress
              });
              // Navigate to home or ride tracking screen
              router.push("/(root)/(tabs)/home");

            },
          },
        ]
      );
    }, 2000);
  };

  const packageDisplayName = PACKAGE_DISPLAY_NAMES[packageType as keyof typeof PACKAGE_DISPLAY_NAMES] || packageType;

  return (
    <RideLayout title="Confirm Your Ride">
      <View style={styles.container}>
        <Text style={styles.title}>Ride Summary</Text>

        {/* Package and Driver Info */}
        <View style={styles.summaryCard}>
          <View style={styles.packageInfo}>
            <Text style={styles.packageName}>{packageDisplayName}</Text>
            <Text style={styles.packagePrice}>ETB {estimatedPrice}</Text>
          </View>

          <View style={styles.driverInfo}>
            <Image
              source={{ uri: driverDetails?.profile_image_url }}
              style={styles.driverImage}
            />
            <View style={styles.driverDetails}>
              <Text style={styles.driverName}>{driverDetails?.title}</Text>
              <View style={styles.ratingContainer}>
                <Image
                  source={icons.star}
                  style={styles.starIcon}
                  resizeMode="contain"
                />
                <Text style={styles.rating}>{driverDetails?.rating}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Ride Details */}
        <View style={styles.rideDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Package Type</Text>
            <Text style={styles.detailValue}>{packageDisplayName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Distance</Text>
            <Text style={styles.detailValue}>{distance} km</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Estimated Time</Text>
            <Text style={styles.detailValue}>{duration} minutes</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Car Seats</Text>
            <Text style={styles.detailValue}>{driverDetails?.car_seats}</Text>
          </View>

          <View style={[styles.detailRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Price</Text>
            <Text style={styles.totalPrice}>ETB {estimatedPrice}</Text>
          </View>
        </View>

        {/* Route Information */}
        <View style={styles.locationContainer}>
          <Text style={styles.locationTitle}>Your Route</Text>
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.pickupDot]} />
            <Text style={styles.locationText} numberOfLines={2}>
              {userAddress || "Pickup location"}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.destinationDot]} />
            <Text style={styles.locationText} numberOfLines={2}>
              {destinationAddress || "Destination"}
            </Text>
          </View>
        </View>

        {/* Payment Section */}
        <View style={styles.paymentContainer}>
          <Text style={styles.paymentTitle}>Payment Details</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Card Number</Text>
            <TextInput
              style={styles.textInput}
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChangeText={setCardNumber}
              keyboardType="numeric"
              maxLength={16}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.inputLabel}>Expiry Date</Text>
              <TextInput
                style={styles.textInput}
                placeholder="MM/YY"
                value={expiryDate}
                onChangeText={setExpiryDate}
                maxLength={5}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.inputLabel}>CVV</Text>
              <TextInput
                style={styles.textInput}
                placeholder="123"
                value={cvv}
                onChangeText={setCvv}
                keyboardType="numeric"
                maxLength={3}
                secureTextEntry
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.payButton, isProcessing && styles.payButtonDisabled]}
            onPress={handlePayment}
            disabled={isProcessing}
          >
            <Text style={styles.payButtonText}>
              {isProcessing
                ? "Processing..."
                : `Pay ETB ${estimatedPrice}`}
            </Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            This is a demo payment. No real transaction will occur.
          </Text>
        </View>
      </View>
    </RideLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 16,
    color: "#1f2937",
  },
  summaryCard: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  packageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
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
  driverInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  driverImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  driverDetails: {
    flex: 1,
    marginLeft: 12,
  },
  driverName: {
    fontSize: 16,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  starIcon: {
    width: 16,
    height: 16,
  },
  rating: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    marginLeft: 4,
    color: '#6b7280',
  },
  rideDetails: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  totalRow: {
    borderBottomWidth: 0,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    color: "#6b7280",
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Jakarta-Medium",
    color: "#1f2937",
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: "Jakarta-SemiBold",
    color: "#1f2937",
  },
  totalPrice: {
    fontSize: 18,
    fontFamily: "Jakarta-Bold",
    color: "#059669",
  },
  locationContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  locationTitle: {
    fontSize: 16,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 12,
    color: "#1f2937",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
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
    fontFamily: "Jakarta-Regular",
    color: "#4b5563",
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: '#d1d5db',
    marginLeft: 4,
    marginBottom: 8,
  },
  paymentContainer: {
    marginTop: 10,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: "Jakarta-Medium",
    color: "#374151",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Jakarta-Regular",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  row: {
    flexDirection: "row",
  },
  payButton: {
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  payButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Jakarta-SemiBold",
  },
  note: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Jakarta-Regular",
    color: "#6B7280",
    marginTop: 12,
    fontStyle: "italic",
  },
  paymentTitle: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 16,
    color: "#1f2937",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
    fontFamily: "Jakarta-Medium",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
    color: "#EF4444",
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    fontFamily: "Jakarta-Regular",
    marginBottom: 20,
  },
  backButton: {
    padding: 12,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Jakarta-Medium',
  },
});

export default BookRide;