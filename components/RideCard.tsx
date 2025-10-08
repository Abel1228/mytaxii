import { Image, Text, View, StyleSheet } from "react-native";
import { icons } from "@/constants";
import { Ride } from "@/types/type";
import { formatDate, formatTime } from "@/lib/utils";

const RideCard = ({ ride }: { ride: Ride }) => {
  const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${ride.destination_latitude},${ride.destination_longitude}&zoom=14&size=300x200&maptype=roadmap&markers=color:red%7C${ride.destination_latitude},${ride.destination_longitude}&key=${'AIzaSyCKHhU_vGRvfk99jH9BikS1hUtv7HRMK5I'}`;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardContent}>
        <View style={styles.headerSection}>
          <Image
            source={{ uri: staticMapUrl }}
            style={styles.mapImage}
          />

          <View style={styles.addressSection}>
            <View style={styles.addressRow}>
              <Image source={icons.to} style={styles.icon} />
              <Text style={styles.addressText} numberOfLines={1}>
                {ride.origin_address}
              </Text>
            </View>

            <View style={styles.addressRow}>
              <Image source={icons.point} style={styles.icon} />
              <Text style={styles.addressText} numberOfLines={1}>
                {ride.destination_address}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date & Time</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {formatDate(ride.created_at)}, {formatTime(ride.ride_time)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Driver</Text>
            <Text style={styles.detailValue}>
              {ride.driver.first_name} {ride.driver.last_name}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Car Seats</Text>
            <Text style={styles.detailValue}>
              {ride.driver.car_seats}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Status</Text>
            <Text style={[
              styles.detailValue,
              styles.paymentStatus,
              ride.payment_status === "paid" ? styles.paid : styles.unpaid
            ]}>
              {ride.payment_status}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 12,
  },
  cardContent: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: 12,
    width: "100%",
  },
  headerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  mapImage: {
    width: 80,
    height: 90,
    borderRadius: 8,
  },
  addressSection: {
    flexDirection: "column",
    marginLeft: 20,
    gap: 20,
    flex: 1,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  icon: {
    width: 20,
    height: 20,
  },
  addressText: {
    fontSize: 14,
    fontFamily: "Jakarta-Medium",
    flex: 1,
  },
  detailsSection: {
    flexDirection: "column",
    width: "100%",
    marginTop: 20,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    padding: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: "Jakarta-Medium",
    color: "#6B7280",
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Jakarta-Bold",
  },
  paymentStatus: {
    textTransform: "capitalize",
  },
  paid: {
    color: "#10B981",
  },
  unpaid: {
    color: "#EF4444",
  },
});

export default RideCard;