import { icons } from "@/constants";
import { GoogleInputProps } from "@/types/type";
import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";

const googlePlacesApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

const GoogleTextInput = ({
  icon,
  initialLocation,
  containerStyle,
  textInputBackgroundColor,
  handlePress,
}: GoogleInputProps) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <GooglePlacesAutocomplete
        placeholder="Search"
        fetchDetails={true}
        debounce={400}
        minLength={2}
        enablePoweredByContainer={false}
        nearbyPlacesAPI="GooglePlacesSearch"
        currentLocation={true} 
        currentLocationLabel="Use my current location"
        GooglePlacesSearchQuery={{
          rankby: "distance",
          type: "restaurant",
        }}
        GooglePlacesDetailsQuery={{}}
        GoogleReverseGeocodingQuery={{}}
        filterReverseGeocodingByTypes={[]}
        predefinedPlaces={[]}
        predefinedPlacesAlwaysVisible={false}
        keyboardShouldPersistTaps="always"
        listUnderlayColor="#c8c7cc"
        listViewDisplayed="auto"
        keepResultsAfterBlur={false}
        
        timeout={20000}
        suppressDefaultStyles={false}
        enableHighAccuracyLocation={true}
        
        query={{
          key: googlePlacesApiKey,
          language: "en",
          types: "geocode",
          components: "country:et",
        }}
        onPress={(data, details = null) => {
          if (details?.geometry?.location) {
            handlePress({
              latitude: details.geometry.location.lat,
              longitude: details.geometry.location.lng,
              address: data.description || "Selected location",
            });
          }
        }}
        onFail={(error) =>
          console.warn("GooglePlacesAutocomplete error:", error)
        }
        onNotFound={() => console.warn("No places found")}
        onTimeout={() =>
          console.warn("GooglePlacesAutocomplete: request timeout")
        }
        styles={{
          container: styles.autocompleteContainer,
          textInputContainer: styles.textInputContainer,
          textInput: {
            backgroundColor: textInputBackgroundColor || "#FFFFFF",
            fontSize: 16,
            fontWeight: "600",
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 12,
            paddingLeft: 40, // Make space for icon
          },
          listView: {
            backgroundColor: textInputBackgroundColor || "#FFFFFF",
            borderRadius: 10,
            marginTop: 8,
            elevation: 3,
          },
        }}
        renderLeftButton={() => (
          <View style={styles.iconContainer}>
            <Image
              source={icon || icons.search}
              style={styles.icon}
              resizeMode="contain"
            />
          </View>
        )}
        textInputProps={{
          placeholderTextColor: "#6B7280",
          placeholder: initialLocation || "Where do you want to go?",
        }}
        listEmptyComponent={<View style={{ display: "none" }} />}
       
       
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 50,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1, // This makes the scrollable content expand
  },
  autocompleteContainer: {
    flex: 1,
  },
  textInputContainer: {
    backgroundColor: "transparent",
    borderTopWidth: 0,
    borderBottomWidth: 0,
  },
  iconContainer: {
    position: "absolute",
    left: 12,
    zIndex: 10,
    width: 20,
    height: 20,
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: "#6B7280",
  },
});

export default GoogleTextInput;
