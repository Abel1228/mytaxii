import { icons } from "@/constants";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RideCard from "../../../components/RideCard";

const recentRides = [
  {
    ride_id: "1",
    origin_address: "Addis Ababa, Bole",
    destination_address: "Adama, Oromia",
    origin_latitude: 8.9806,
    origin_longitude: 38.7578,
    destination_latitude: 8.5461,
    destination_longitude: 39.2694,
    ride_time: 95,
    fare_price: 850.0,
    payment_status: "paid",
    driver_id: 1,
    user_id: "1",
    created_at: "2024-08-12 08:30:20.620007",
    driver: {
      driver_id: "1",
      first_name: "Abebe",
      last_name: "Kebede",
      profile_image_url:
        "https://ucarecdn.com/6ea6d83d-ef1a-483f-9106-837a3a5b3f67/-/preview/1000x666/",
      car_image_url:
        "https://ucarecdn.com/a3872f80-c094-409c-82f8-c9ff38429327/-/preview/930x932/",
      car_seats: 4,
      rating: "4.80",
    },
  },
  {
    ride_id: "2",
    origin_address: "Adama, City Center",
    destination_address: "Bishoftu, Oromia",
    origin_latitude: 8.5461,
    origin_longitude: 39.2694,
    destination_latitude: 8.7523,
    destination_longitude: 38.9785,
    ride_time: 45,
    fare_price: 450.0,
    payment_status: "paid",
    driver_id: 2,
    user_id: "1",
    created_at: "2024-08-11 14:20:17.683046",
    driver: {
      driver_id: "2",
      first_name: "Temesgen",
      last_name: "Girma",
      profile_image_url:
        "https://ucarecdn.com/dae59f69-2c1f-48c3-a883-017bcf0f9950/-/preview/1000x666/",
      car_image_url:
        "https://ucarecdn.com/a2dc52b2-8bf7-4e49-9a36-3ffb5229ed02/-/preview/465x466/",
      car_seats: 5,
      rating: "4.60",
    },
  },
  {
    ride_id: "3",
    origin_address: "Addis Ababa, Mexico",
    destination_address: "Adama, Alemgena",
    origin_latitude: 9.0054,
    origin_longitude: 38.7636,
    destination_latitude: 8.5461,
    destination_longitude: 39.2694,
    ride_time: 88,
    fare_price: 780.0,
    payment_status: "paid",
    driver_id: 3,
    user_id: "1",
    created_at: "2024-08-10 10:15:01.809053",
    driver: {
      driver_id: "3",
      first_name: "Mulu",
      last_name: "Worku",
      profile_image_url:
        "https://ucarecdn.com/0330d85c-232e-4c30-bd04-e5e4d0e3d688/-/preview/826x822/",
      car_image_url:
        "https://ucarecdn.com/289764fb-55b6-4427-b1d1-f655987b4a14/-/preview/930x932/",
      car_seats: 4,
      rating: "4.90",
    },
  },
  {
    ride_id: "4",
    origin_address: "Adama, Batu",
    destination_address: "Mojo, Oromia",
    origin_latitude: 8.5461,
    origin_longitude: 39.2694,
    destination_latitude: 8.5861,
    destination_longitude: 39.12,
    ride_time: 25,
    fare_price: 280.0,
    payment_status: "pending",
    driver_id: 4,
    user_id: "1",
    created_at: "2024-08-12 16:45:54.297838",
    driver: {
      driver_id: "4",
      first_name: "Hana",
      last_name: "Mohammed",
      profile_image_url:
        "https://ucarecdn.com/0330d85c-232e-4c30-bd04-e5e4d0e3d688/-/preview/826x822/",
      car_image_url:
        "https://ucarecdn.com/289764fb-55b6-4427-b1d1-f655987b4a14/-/preview/930x932/",
      car_seats: 6,
      rating: "4.70",
    },
  },
];

const Home = () => {
  const { user } = useUser();
  const { signOut } = useAuth();
  const [greeting, setGreeting] = useState("Good Morning");
  const router = useRouter();
  const handleSignOut = () => {
    signOut();
  };
  // Dynamic greeting based on time of day
  useEffect(() => {
    const getGreeting = () => {
      const hour = new Date().getHours();

      if (hour >= 5 && hour < 12) {
        return "Good morning";
      } else if (hour >= 12 && hour < 17) {
        return "Good afternoon";
      } else if (hour >= 17 && hour < 21) {
        return "Good evening";
      } else {
        return "Good night";
      }
    };

    setGreeting(getGreeting());

    // Update greeting every minute to handle day/night transitions
    const interval = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Add this function for quick actions
  const handleQuickAction = (action: string) => {
    switch (action) {
      case "Book Ride":
        router.push("/(root)/(tabs)/rides");
        break;
      case "Ride History":
        router.push("/(root)/(tabs)/rides"); // or create a separate history screen
        break;
      case "Wallet":
        // router.push("/(root)/wallet");
        break;
      case "Promotions":
        // router.push("/(root)/promotions");
        break;
      default:
        break;
    }
  };
  const quickActions = [
    { icon: icons.car, label: "Book Ride", color: "#FF6B6B" },
    { icon: icons.clock, label: "Ride History", color: "#4ECDC4" },
    { icon: icons.wallet, label: "Wallet", color: "#45B7D1" },
    { icon: icons.star, label: "Promotions", color: "#FFA94D" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.userName}>{user?.firstName} 👋</Text>
            </View>
            <TouchableOpacity
              onPress={handleSignOut}
              style={styles.logoutButton}
            >
              <Image source={icons.logout} style={styles.logoutIcon} />
            </TouchableOpacity>
          </View>

          {/* Stats Card - Fixed gradient */}
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Your Stats</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>12</Text>
                <Text style={styles.statLabel}>Rides</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>4.8</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>$45</Text>
                <Text style={styles.statLabel}>Saved</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={() => handleQuickAction(action.label)}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: action.color }]}
                >
                  <Image
                    source={action.icon}
                    style={styles.actionIconImage}
                    tintColor="#FFFFFF"
                  />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <View style={styles.activityLeft}>
                <View
                  style={[styles.activityIcon, { backgroundColor: "#D1FAE5" }]}
                >
                  <Image
                    source={icons.check}
                    style={styles.activityIconImage}
                    tintColor="#10B981"
                  />
                </View>
                <View>
                  <Text style={styles.activityTitle}>Ride Completed</Text>
                  <Text style={styles.activityTime}>Today, 9:30 AM</Text>
                </View>
              </View>
              <Text style={styles.activityAmount}>$12.50</Text>
            </View>

            <View style={styles.activityItem}>
              <View style={styles.activityLeft}>
                <View
                  style={[styles.activityIcon, { backgroundColor: "#DBEAFE" }]}
                >
                  <Image
                    source={icons.car}
                    style={styles.activityIconImage}
                    tintColor="#3B82F6"
                  />
                </View>
                <View>
                  <Text style={styles.activityTitle}>Ride Scheduled</Text>
                  <Text style={styles.activityTime}>Tomorrow, 2:00 PM</Text>
                </View>
              </View>
              <Text style={styles.activityStatus}>Scheduled</Text>
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Rides</Text>
          {recentRides.map((ride) => (
            <RideCard key={ride.ride_id} ride={ride} />
          ))}
        </View>
        {/* Add some extra space at the bottom to ensure scrollability */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1, // This makes the scrollable content expand
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    color: "#6B7280",
    fontSize: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3be0f6",
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "#F3F4F6",
    padding: 12,
    borderRadius: 50,
  },
  logoutIcon: {
    width: 34,
    height: 34,
  },
  statsCard: {
    backgroundColor: "#3be0f6",
    borderRadius: 20,
    padding: 24,
  },
  statsTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  statLabel: {
    color: "#fffff",
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  actionIconImage: {
    width: 24,
    height: 24,
  },
  actionLabel: {
    color: "#1F2937",
    fontWeight: "600",
    fontSize: 16,
  },
  activityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  activityItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  activityLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityIconImage: {
    width: 20,
    height: 20,
  },
  activityTitle: {
    color: "#1F2937",
    fontWeight: "600",
    fontSize: 16,
  },
  activityTime: {
    color: "#6B7280",
    fontSize: 14,
    marginTop: 2,
  },
  activityAmount: {
    color: "#10B981",
    fontWeight: "bold",
    fontSize: 16,
  },
  activityStatus: {
    color: "#3B82F6",
    fontWeight: "bold",
    fontSize: 16,
  },
  bottomSpace: {
    height: 40,
  },
});

export default Home;
