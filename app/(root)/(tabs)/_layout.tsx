import { Tabs } from "expo-router";
import { Image, ImageSourcePropType, View, StyleSheet } from "react-native";
import { icons } from "@/constants";

const TabIcon = ({
  source,
  focused,
  iconColor,
}: {
  source: ImageSourcePropType;
  focused: boolean;
  iconColor: string;
}) => (
  <View style={focused ? styles.iconContainerFocused : styles.iconContainer}>
    <View style={[
      styles.iconBackground,
      focused && { backgroundColor: iconColor }
    ]}>
      <Image
        source={source}
        tintColor={focused ? "#FFFFFF" : "#94A3B8"}
        resizeMode="contain"
        style={styles.icon}
      />
    </View>
    {focused && (
      <View style={[styles.activeIndicator, { backgroundColor: iconColor }]} />
    )}
  </View>
);

export default function Layout() {
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              source={icons.home} 
              focused={focused} 
              iconColor="#FF6B6B" 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="rides"
        options={{
          title: "Rides",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              source={icons.list} 
              focused={focused} 
              iconColor="#4ECDC4" 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "Chat",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              source={icons.chat} 
              focused={focused} 
              iconColor="#45B7D1" 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              source={icons.profile} 
              focused={focused} 
              iconColor="#FFA94D" 
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#1E293B",
    borderRadius: 30,
    marginHorizontal: 20,
    marginBottom: 25,
    height: 80,
    position: "absolute",
    borderTopWidth: 0,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    paddingHorizontal: 20,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  iconContainerFocused: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    transform: [{ translateY: -5 }],
  },
  iconBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  icon: {
    width: 24,
    height: 24,
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
    backgroundColor: "#FF6B6B",
  },
});