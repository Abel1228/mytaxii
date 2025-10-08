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

const BookRide = () => {
  const { user } = useUser();
  const { userAddress, destinationAddress } = useLocationStore();
  const { drivers, selectedDriver } = useDriverStore();
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Safe filtering with fallback
  const driverDetails = drivers?.filter(
    (driver) => +driver.id === selectedDriver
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

  if (!selectedDriver || !driverDetails) {
    return (
      <RideLayout title="Book Ride">
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No driver selected</Text>
          <Text style={styles.errorSubtext}>
            Please go back and select a driver first
          </Text>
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
        `Your ride with ${driverDetails?.title} has been confirmed!`,
        [
          {
            text: "OK",
            onPress: () => console.log("Ride booked successfully"),
          },
        ]
      );
    }, 2000);
  };

  return (
    <RideLayout title="Book Ride">
      <View style={styles.container}>
        <Text style={styles.title}>Ride Information</Text>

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

        <View style={styles.rideDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Ride Price</Text>
            <Text style={styles.detailValuePrice}>
              ETB {driverDetails?.price}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Pickup Time</Text>
            <Text style={styles.detailValue}>
              {formatTime(driverDetails?.time!)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Car Seats</Text>
            <Text style={styles.detailValue}>{driverDetails?.car_seats}</Text>
          </View>
        </View>

        <View style={styles.locationContainer}>
          <View style={styles.locationRow}>
            <Image source={icons.to} style={styles.locationIcon} />
            <Text style={styles.locationText}>{userAddress}</Text>
          </View>

          <View style={styles.locationRow}>
            <Image source={icons.point} style={styles.locationIcon} />
            <Text style={styles.locationText}>{destinationAddress}</Text>
          </View>
        </View>

        {/* Fake Payment Section */}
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
                : `Pay ETB ${driverDetails?.price}`}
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
    marginBottom: 12,
  },
  driverInfo: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
  },
  driverImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  driverDetails: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  driverName: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  starIcon: {
    width: 20,
    height: 20,
  },
  rating: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
    marginLeft: 2,
  },
  rideDetails: {
    flexDirection: "column",
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: "#F8FAFC",
    marginTop: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingVertical: 12,
  },
  detailLabel: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
  },
  detailValue: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
  },
  detailValuePrice: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
    color: "#0CC25F",
  },
  locationContainer: {
    flexDirection: "column",
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    marginTop: 20,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#D1D5DB",
    paddingVertical: 12,
  },
  locationIcon: {
    width: 24,
    height: 24,
  },
  locationText: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
    marginLeft: 8,
  },
  paymentContainer: {
    marginTop: 30,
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
  },
});

export default BookRide;