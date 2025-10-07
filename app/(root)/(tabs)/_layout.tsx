import { Stack } from "expo-router";

const TabsLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="home" />
      <Stack.Screen name="profile" />
    </Stack>
  );
};

export default TabsLayout;

