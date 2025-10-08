import CustomButton from "@/components/CustomButton";
import GoogleTextInput from "@/components/GoogleTextInput";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { useLocationStore } from "@/store";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const FindRide = () => {
  const {
    userAddress,
    destinationAddress,
    setDestinationLocation,
    setUserLocation,
  } = useLocationStore();

  return (
    <RideLayout title="Ride">
      {/* From Location - User's Current Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>From</Text>
        <GoogleTextInput
          icon={icons.target}
          initialLocation={userAddress || "Use my current location"}
          containerStyle={styles.inputContainer}
          textInputBackgroundColor="#f5f5f5"
          handlePress={(location) => setUserLocation(location)}
        />
      </View>

      {/* To Location - Destination */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>To</Text>
        <GoogleTextInput
          icon={icons.map}
          initialLocation={destinationAddress || "Enter destination"}
          containerStyle={styles.inputContainer}
          textInputBackgroundColor="#f5f5f5"
          handlePress={(location) => setDestinationLocation(location)}
        />
      </View>

      {/* Find Button */}
      <CustomButton
        title="Find Now"
        onPress={() => {
          // Add validation to ensure both locations are selected
          if (userAddress && destinationAddress) {
            router.push("/confirm-ride");
          } else {
            // Show error or alert
            console.warn("Please select both locations");
          }
        }}
        style={styles.findButton}
      />
    </RideLayout>
  );
};

const styles = StyleSheet.create({
  section: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Jakarta-SemiBold",
    marginBottom: 12,
  },
  inputContainer: {
    backgroundColor: "#f5f5f5",
  },
  findButton: {
    marginTop: 20,
  },
});

export default FindRide;