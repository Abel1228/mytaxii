import { icons } from "@/constants";
import { useAuth, useUser } from "@clerk/clerk-expo";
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

const Home = () => {
  const { user } = useUser();
  const { signOut } = useAuth();
  const [greeting, setGreeting] = useState("Good Morning");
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
        contentContainerStyle={styles.scrollContent} // Added this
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
              <TouchableOpacity key={index} style={styles.actionCard}>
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
    height: 40, // Extra space to ensure scrollability
  },
});

export default Home;
