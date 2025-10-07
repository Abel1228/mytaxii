import OAuth from "@/components/OAuth";
import { useSignIn } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CustomButton from "../../components/CustomButton";
import InputField from "../../components/InputField";
import { icons, images } from "../../constants";

const { width, height } = Dimensions.get("window");

const SignIn = () => {
  const [form, setForm] = useState({ email: "", password: "" });

  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const onSignInPress = useCallback(async () => {
    if (!isLoaded) return;

    try {
      const signInAttempt = await signIn.create({
        identifier: form.email,
        password: form.password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.push(`/(root)/(tabs)/home`);
      } else {
        // See https://clerk.com/docs/custom-flows/error-handling for more info on error handling
        console.log(JSON.stringify(signInAttempt, null, 2));
        Alert.alert("Error", "Log in failed. Please try again.");
      }
    } catch (err: any) {
      console.log(JSON.stringify(err, null, 2));
      Alert.alert("Error", err.errors[0].longMessage);
    }
  }, [isLoaded, form]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.bannerContainer}>
          <Image
            source={images.signUpCar}
            style={styles.bannerImage}
            resizeMode="cover"
          />
          <View style={styles.overlay} />
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Welcome Back</Text>
            <Text style={styles.bannerSubtitle}>
              Log in to continue your journey
            </Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.formWrapper}>
          <View style={styles.formCard}>
            <InputField
              label="Email"
              placeholder="you@example.com"
              icon={icons.email}
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(value) => setForm({ ...form, email: value })}
            />
            <InputField
              label="Password"
              placeholder="••••••••"
              icon={icons.lock}
              secureTextEntry
              textContentType="password"
              value={form.password}
              onChangeText={(value) => setForm({ ...form, password: value })}
            />
            <CustomButton
              title="Sign In"
              onPress={onSignInPress}
              style={styles.signInButton}
            />
          </View>

          <OAuth />

          <Link href="/sign-up" style={styles.linkText}>
            Don't have an account?{" "}
            <Text style={styles.linkHighlight}>Sign Up</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  bannerContainer: {
    position: "relative",
    width: width,
    height: height * 0.3, // Responsive height
    maxHeight: 280,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  bannerTextContainer: {
    position: "absolute",
    bottom: 25,
    left: 20,
    right: 20,
  },
  bannerTitle: {
    fontSize: Platform.OS === "ios" ? 30 : 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  bannerSubtitle: {
    color: "#E5E5E5",
    marginTop: 4,
    fontSize: 15,
  },
  formWrapper: {
    paddingHorizontal: 24,
    paddingVertical: 30,
    minHeight: height * 0.6, // Ensure enough space for form
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  signInButton: {
    marginTop: 20,
  },
  linkText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 15,
    color: "#707070",
  },
  linkHighlight: {
    color: "#1E90FF",
    fontWeight: "600",
  },
});

export default SignIn;
