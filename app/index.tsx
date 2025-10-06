import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "react-native";
const HomeScreen = () => {
  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <Text>Welcome to Uber!</Text>
    </SafeAreaView>
  );
};
export default HomeScreen;
