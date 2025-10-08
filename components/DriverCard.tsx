import { icons } from "@/constants";
import { formatTime } from "@/lib/utils";
import { DriverCardProps } from "@/types/type";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DriverCard = ({ item, selected, setSelected }: DriverCardProps) => {
  return (
    <TouchableOpacity
      onPress={setSelected}
      style={[
        styles.container,
        selected === item.id ? styles.selected : styles.default
      ]}
    >
      <Image
        source={{ uri: item.profile_image_url }}
        style={styles.driverImage}
      />

      <View style={styles.infoContainer}>
        <View style={styles.nameContainer}>
          <Text style={styles.driverName}>{item.title}</Text>

          <View style={styles.ratingContainer}>
            <Image source={icons.star} style={styles.starIcon} />
            <Text style={styles.rating}>4</Text>
          </View>
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.detailItem}>
            <Image source={icons.dollar} style={styles.detailIcon} />
            <Text style={styles.detailText}>{item.price} ETB </Text>
          </View>

          <Text style={styles.separator}>|</Text>

          <Text style={styles.detailText}>
            {formatTime(item.time!)}
          </Text>

          <Text style={styles.separator}>|</Text>

          <Text style={styles.detailText}>
            {item.car_seats} seats
          </Text>
        </View>
      </View>

      <Image
        source={{ uri: item.car_image_url }}
        style={styles.carImage}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 4,
  },
  selected: {
    backgroundColor: "#F8FAFC",
  },
  default: {
    backgroundColor: "#FFFFFF",
  },
  driverImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  infoContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    marginHorizontal: 12,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginBottom: 4,
  },
  driverName: {
    fontSize: 18,
    fontFamily: "Jakarta-Regular",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  starIcon: {
    width: 14,
    height: 14,
  },
  rating: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    marginLeft: 2,
  },
  detailsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailIcon: {
    width: 16,
    height: 16,
  },
  detailText: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    marginLeft: 4,
    color: "#6B7280",
  },
  separator: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    color: "#6B7280",
    marginHorizontal: 4,
  },
  carImage: {
    height: 56,
    width: 56,
  },
});

export default DriverCard;