import OAuth from "@/components/OAuth";
import { useSignUp } from "@clerk/clerk-expo";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import CustomButton from "../../components/CustomButton";
import InputField from "../../components/InputField";
import { icons, images } from "../../constants";
import ReactNativeModal from "react-native-modal";
import { fetchAPI } from "@/lib/fetch";

const { width, height } = Dimensions.get("window");

const SignUp = () => {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [verification, setVerification] = useState({
    state: "default",
    error: "",
    code: "",
  });

  // Handle submission of sign-up form
  const onSignUpPress = async () => {
    if (!isLoaded) return;

    // Start sign-up process using email and password provided
    try {
      await signUp.create({
        emailAddress: form.email,
        password: form.password,
      });

      // Send user an email with verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      // Set 'pendingVerification' to true to display second form
      // and capture OTP code
      setVerification({ ...verification, state: "pending" });
    } catch (err) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
    }
  };

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return;

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code: verification.code,
      });

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === "complete") {
        // todo create db user
         await fetchAPI("/(api)/user", {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            clerkId: signUpAttempt.createdUserId,
          }),
        });
        await setActive({ session: signUpAttempt.createdSessionId });
        setVerification({ ...verification, state: "success" });
        setShowSuccessModal(true);
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        setVerification({
          ...verification,
          error: "Verification failed. Please try again.",
          state: "failed",
        });
        console.error(JSON.stringify(signUpAttempt, null, 2));
      }
    } catch (err: any) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      setVerification({
        ...verification,
        error: err.errors[0].longMessage,
        state: "failed",
      });
      console.error(JSON.stringify(err, null, 2));
    }
  };

  // Remove the conditional return and handle everything with modals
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
            <Text style={styles.bannerSubtitle}>
              Start your first ride today
            </Text>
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

      {/* Verification Modal */}
      <ReactNativeModal
        isVisible={verification.state === "pending"}
        style={styles.modal}
        backdropOpacity={0.6}
        animationIn="fadeInUp"
        animationOut="fadeOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Verification</Text>
          <Text style={styles.modalSubtitle}>
            We've sent a verification code to {form.email}.
          </Text>
          <InputField
            style={[styles.verificationInput, { color: "#000000" }]}
            label="Code"
            icon={icons.lock}
            placeholder="12345"
            value={verification.code}
            keyboardType="numeric"
            onChangeText={(code) => setVerification({ ...verification, code })}
          />

          {verification.error && (
            <Text style={styles.errorText}>{verification.error}</Text>
          )}
          <CustomButton
            title="Verify Email"
            onPress={onVerifyPress}
            style={styles.modalButton}
          />
        </View>
      </ReactNativeModal>

      {/* Success Modal */}
      <ReactNativeModal
        isVisible={showSuccessModal}
        style={styles.modal}
        backdropOpacity={0.6}
        animationIn="fadeInUp"
        animationOut="fadeOutDown"
        onBackdropPress={() => setShowSuccessModal(false)}
      >
        <View style={styles.successModalContainer}>
          <Image source={images.check} style={styles.modalImage} />
          <Text style={styles.successModalTitle}>Verified</Text>
          <Text style={styles.successModalText}>
            You have successfully verified your account.
          </Text>
          <CustomButton
            title="Browse Home"
            onPress={() => {
              setShowSuccessModal(false);
              router.push(`/(root)/(tabs)/home`);
            }}
            style={styles.modalButton}
          />
        </View>
      </ReactNativeModal>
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
    fontSize: 46,
  },
  // Modal styles
  modal: {
    margin: 0,
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingBottom: Platform.OS === "ios" ? 40 : 32,
    minHeight: 300,
  },
  successModalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
    marginHorizontal: 20,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },
  verificationInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#000000",
  },
  modalSubtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 24,
    lineHeight: 22,
  },
  modalImage: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  successModalTitle: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111827",
    textAlign: "center",
  },
  successModalText: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 8,
  },
  modalButton: {
    marginTop: 24,
  },
  errorText: {
    color: "red",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 8,
  },
});

export default SignUp;
