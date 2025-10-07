import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swiper from "react-native-swiper";
import CustomButton from "../../components/CustomButton";
import { onboarding } from "../../constants/index";

const { width, height } = Dimensions.get("window");

const OnboardingScreen = () => {
  const swiperRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === onboarding.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      router.replace("/(auth)/sign-up");
    } else {
      swiperRef.current?.scrollBy(1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        onPress={() => router.replace("/(auth)/sign-up")}
        style={styles.skipButton}
      >
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <View style={styles.swiperContainer}>
        <Swiper
          ref={swiperRef}
          loop={false}
          showsPagination={true}
          dot={<View style={styles.dot} />}
          activeDot={<View style={styles.activeDot} />}
          onIndexChanged={(index) => setActiveIndex(index)}
          removeClippedSubviews={false}
        >
          {onboarding.map((item) => (
            <View key={item.id} style={styles.slide}>
              <Image
                source={item.image}
                style={styles.image}
                resizeMode="contain"
                onLoad={() =>
                  console.log(`Image ${item.id} loaded successfully`)
                }
                onError={(e) =>
                  console.log("Image error:", e.nativeEvent.error)
                }
              />
              <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            </View>
          ))}
        </Swiper>
      </View>

      <View style={styles.buttonContainer}>
        <CustomButton
          title={isLastSlide ? "Get Started" : "Next"}
          onPress={handleNext}
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  swiperContainer: {
    flex: 1,
    marginVertical: 20,
  },
  skipButton: {
    alignSelf: "flex-end",
    padding: 16,
    zIndex: 1,
  },
  skipText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  image: {
    width: width * 0.8,
    height: height * 0.4,
    marginBottom: 40,
  },
  textContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#000",
  },
  description: {
    fontSize: 16,
    color: "#858585",
    textAlign: "center",
    lineHeight: 22,
  },
  dot: {
    width: 32,
    height: 4,
    marginHorizontal: 4,
    backgroundColor: "#E2E8F0",
    borderRadius: 2,
  },
  activeDot: {
    width: 32,
    height: 4,
    marginHorizontal: 4,
    backgroundColor: "#0286FF",
    borderRadius: 2,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  button: {
    width: "100%",
  },
});

export default OnboardingScreen;
