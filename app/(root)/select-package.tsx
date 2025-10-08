import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import CustomButton from "@/components/CustomButton";
import RideLayout from "@/components/RideLayout";
import { useLocationStore } from "@/store";
import { RidePackage } from "@/types/type";
import {
  calculateRoute,
  calculateAllPackagePrices,
} from "@/lib/routeCalculator";

const RIDE_PACKAGES: Omit<
  RidePackage,
  "totalPrice" | "distance" | "duration"
>[] = [
  {
    id: 1,
    type: "basic",
    name: "Basic Ride",
    description: "Affordable everyday rides",
    price_per_km: 12,
    estimated_time: 5,
    car_seats: 4,
    features: ["Affordable", "Everyday rides", "4 seats"],
  },
  {
    id: 2,
    type: "premium",
    name: "Premium Ride",
    description: "Comfort with extra space",
    price_per_km: 18,
    estimated_time: 3,
    car_seats: 4,
    features: ["Extra comfort", "Priority pickup", "4 seats"],
  },
  {
    id: 3,
    type: "luxury",
    name: "Luxury Ride",
    description: "Premium luxury vehicles",
    price_per_km: 25,
    estimated_time: 2,
    car_seats: 4,
    features: ["Luxury cars", "Executive service", "4 seats"],
  },
];

interface PackageWithPrice
  extends Omit<RidePackage, "totalPrice" | "distance" | "duration"> {
  totalPrice: number;
  distance: number;
  duration: number;
}

const SelectPackage = () => {
  const {
    userAddress,
    destinationAddress,
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
  } = useLocationStore();

  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [packagesWithPrices, setPackagesWithPrices] = useState<
    PackageWithPrice[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate route and prices when component mounts
  useEffect(() => {
    calculateRouteAndPrices();
  }, []);

  const calculateRouteAndPrices = async () => {
    console.log("Starting route calculation...");
    console.log("User location:", { userLatitude, userLongitude });
    console.log("Destination:", {
      destinationLatitude,
      destinationLongitude,
    });

    if (
      !userLatitude ||
      !userLongitude ||
      !destinationLatitude ||
      !destinationLongitude
    ) {
      const errorMsg = "Location data missing. Please select both locations.";
      console.error("error", errorMsg);
      setError(errorMsg);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log("🔄 Calling calculateRoute...");
      const route = await calculateRoute(
        { latitude: userLatitude, longitude: userLongitude },
        { latitude: destinationLatitude, longitude: destinationLongitude }
      );

      if (route) {
        console.log("Route calculated successfully:", route);
        const packagePrices = calculateAllPackagePrices(
          route.distance,
          route.duration
        );

        const packagesWithCalculatedPrices = RIDE_PACKAGES.map((pkg) => {
          const priceInfo = packagePrices.find(
            (pp) => pp.packageType === pkg.type
          );
          const result = {
            ...pkg,
            totalPrice: priceInfo?.totalPrice || 0,
            distance: priceInfo?.distance || 0,
            duration: priceInfo?.duration || 0,
          };
          console.log(`Package ${pkg.type}:`, result);
          return result;
        });

        setPackagesWithPrices(packagesWithCalculatedPrices);
        console.log(
          "🎉 All packages calculated:",
          packagesWithCalculatedPrices
        );
      } else {
        const errorMsg =
          "Could not calculate route. Please check your locations and try again.";
        console.error("error", errorMsg);
        setError(errorMsg);
      }
    } catch (err) {
      const errorMsg = "Error calculating route prices. Please try again.";
      console.error("Route calculation error:", err);
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Rest of your component remains the same...
  const handleContinue = () => {
    if (selectedPackage) {
      const selectedPkg = packagesWithPrices.find(
        (p) => p.id === selectedPackage
      );
      if (selectedPkg) {
        router.push({
          pathname: "/select-driver",
          params: {
            packageId: selectedPackage.toString(),
            packageType: selectedPkg.type,
            estimatedPrice: selectedPkg.totalPrice.toString(),
            distance: selectedPkg.distance.toString(),
            duration: selectedPkg.duration.toString(),
          },
        });
      }
    }
  };

  if (isLoading) {
    return (
      <RideLayout title="Choose Your Ride" snapPoints={["75%", "90%"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Calculating your route...</Text>
        </View>
      </RideLayout>
    );
  }

  if (error) {
    return (
      <RideLayout title="Choose Your Ride" snapPoints={["75%", "90%"]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <CustomButton
            title="Try Again"
            onPress={calculateRouteAndPrices}
            style={styles.retryButton}
          />
        </View>
      </RideLayout>
    );
  }

  return (
    <RideLayout title="Choose Your Ride" snapPoints={["75%", "90%"]}>
      {/* Route Summary */}
      <View style={styles.routeSummary}>
        <Text style={styles.routeTitle}>Your Route</Text>
        <View style={styles.routeDetails}>
          <View style={styles.location}>
            <View style={styles.dot} />
            <Text style={styles.locationText} numberOfLines={1}>
              {userAddress || "Pickup location"}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.location}>
            <View style={[styles.dot, styles.destinationDot]} />
            <Text style={styles.locationText} numberOfLines={1}>
              {destinationAddress || "Destination"}
            </Text>
          </View>
        </View>

        {packagesWithPrices.length > 0 && (
          <View style={styles.estimate}>
            <Text style={styles.estimateText}>
              {packagesWithPrices[0].distance.toFixed(1)} km •{" "}
              {packagesWithPrices[0].duration} min
            </Text>
          </View>
        )}

        <View style={styles.continueButtonContainer}>
          <CustomButton
            title={
              selectedPackage ? "Continue to Drivers" : "Select a Ride Package"
            }
            onPress={handleContinue}
            disabled={!selectedPackage}
          />
        </View>
      </View>

      {/* Ride Packages */}
      <FlatList
        data={packagesWithPrices}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.packageCard,
              selectedPackage === item.id && styles.selectedPackage,
            ]}
            onPress={() => setSelectedPackage(item.id)}
          >
            <View style={styles.packageHeader}>
              <View>
                <Text style={styles.packageName}>{item.name}</Text>
                <Text style={styles.packageDescription}>
                  {item.description}
                </Text>
              </View>
              <Text style={styles.packagePrice}>ETB {item.totalPrice}</Text>
            </View>

            <View style={styles.features}>
              {item.features.map((feature, index) => (
                <Text key={index} style={styles.featureText}>
                  • {feature}
                </Text>
              ))}
            </View>

            <View style={styles.packageFooter}>
              <Text style={styles.eta}>ETA: {item.duration} min</Text>
              <Text style={styles.seats}>{item.car_seats} seats</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </RideLayout>
  );
};

// Your styles remain the same...
const styles = StyleSheet.create({
  continueButtonContainer: {
    marginTop: 12,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontFamily: "Jakarta-Medium",
    color: "#6b7280",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Jakarta-Medium",
    color: "#ef4444",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    marginTop: 10,
  },
  routeSummary: {
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  routeTitle: {
    fontSize: 16,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 12,
    color: "#1f2937",
  },
  routeDetails: {
    marginBottom: 8,
  },
  location: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3b82f6",
    marginRight: 12,
  },
  destinationDot: {
    backgroundColor: "#ef4444",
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
    backgroundColor: "#d1d5db",
    marginLeft: 4,
    marginBottom: 8,
  },
  estimate: {
    marginTop: 8,
  },
  estimateText: {
    fontSize: 14,
    fontFamily: "Jakarta-Medium",
    color: "#6b7280",
  },
  packageCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedPackage: {
    borderColor: "#3b82f6",
    backgroundColor: "#f0f9ff",
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  packageName: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
    color: "#1f2937",
    marginBottom: 4,
  },
  packageDescription: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    color: "#6b7280",
  },
  packagePrice: {
    fontSize: 20,
    fontFamily: "Jakarta-Bold",
    color: "#059669",
  },
  features: {
    marginBottom: 12,
  },
  featureText: {
    fontSize: 12,
    fontFamily: "Jakarta-Regular",
    color: "#4b5563",
    marginBottom: 2,
  },
  packageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eta: {
    fontSize: 12,
    fontFamily: "Jakarta-Medium",
    color: "#6b7280",
  },
  seats: {
    fontSize: 12,
    fontFamily: "Jakarta-Medium",
    color: "#6b7280",
  },
  footer: {
    marginTop: 20,
  },
});

export default SelectPackage;
