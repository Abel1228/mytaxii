import Map from "@/components/Map";
import { icons } from "@/constants";
import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import React, { useRef } from "react";
import { Image, LogBox, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Ignore nested VirtualizedLists warning in dev (safe, optional)
LogBox.ignoreLogs(["VirtualizedLists should never be nested inside plain ScrollViews"]);

const RideLayout = ({
  title,
  snapPoints,
  children,
}: {
  title: string;
  snapPoints?: string[];
  children: React.ReactNode;
}) => {
  const bottomSheetRef = useRef<BottomSheet>(null);

  // Detect if the children include GooglePlacesAutocomplete
  const hasGooglePlaces =
    React.Children.toArray(children).some(
      (child: any) =>
        child?.type?.displayName === "GooglePlacesAutocomplete" ||
        child?.type?.name === "GooglePlacesAutocomplete"
    ) || false;

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.mainContainer}>
        <View style={styles.mapContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <View style={styles.backButton}>
                <Image
                  source={icons.backArrow}
                  resizeMode="contain"
                  style={styles.backIcon}
                />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {title || "Go Back"}
            </Text>
          </View>
          <Map />
        </View>

        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints || ["40%", "85%"]}
          index={0}
        >
          {/* Use non-scrollable BottomSheetView if GooglePlacesAutocomplete is inside */}
          {hasGooglePlaces || title === "Choose a Rider" ? (
            <BottomSheetView style={styles.bottomSheetView}>
              {children}
            </BottomSheetView>
          ) : (
            <BottomSheetScrollView style={styles.bottomSheetScrollView}>
              {children}
            </BottomSheetScrollView>
          )}
        </BottomSheet>
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  mapContainer: {
    flex: 1,
    backgroundColor: "#3B82F6",
  },
  header: {
    flexDirection: "row",
    position: "absolute",
    zIndex: 10,
    top: 64,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  backIcon: {
    width: 24,
    height: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Jakarta-SemiBold",
    marginLeft: 20,
  },
  bottomSheetView: {
    flex: 1,
    padding: 20,
  },
  bottomSheetScrollView: {
    flex: 1,
    padding: 20,
  },
});

export default RideLayout;
