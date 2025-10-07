import OAuth from "@/components/OAuth";
import { Link } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import CustomButton from "../../components/CustomButton";
import InputField from "../../components/InputField";
import { icons, images } from "../../constants";

const { width, height } = Dimensions.get("window");

const SignUp = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const onSignUpPress = async () => {
    // later
  };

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
            <Text style={styles.bannerTitle}>Create Account</Text>
            <Text style={styles.bannerSubtitle}>Start your first ride today</Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.formWrapper}>
          <View style={styles.formCard}>
            <InputField
              label="Full Name"
              placeholder="Your full name"
              icon={icons.person}
              value={form.name}
              onChangeText={(value) => setForm({ ...form, name: value })}
            />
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
              placeholder="Create a password"
              icon={icons.lock}
              secureTextEntry
              textContentType="password"
              value={form.password}
              onChangeText={(value) => setForm({ ...form, password: value })}
            />
            <CustomButton 
              title="Sign Up" 
              onPress={onSignUpPress} 
              style={styles.signUpButton} 
            />
          </View>

          <OAuth />

          <Link href="/sign-in" style={styles.linkText}>
            Already have an account?{" "}
            <Text style={styles.linkHighlight}>Log In</Text>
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
    fontSize: Platform.OS === 'ios' ? 30 : 28,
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
    minHeight: height * 0.65, // Ensure enough space for form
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
  signUpButton: {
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

export default SignUp;