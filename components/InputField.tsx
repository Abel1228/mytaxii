import { InputFieldProps } from "@/types/type";
import React, { useState } from "react";
import {
  Image,
  ImageStyle,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

type StyleType = ViewStyle | TextStyle | ImageStyle;

const InputField = ({
  label,
  icon,
  secureTextEntry = false,
  labelStyle,
  containerStyle,
  inputStyle,
  iconStyle,
  ...props
}: InputFieldProps & {
  labelStyle?: TextStyle;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  iconStyle?: ImageStyle;
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Only toggle if this input is meant for passwords
  const isPasswordField = secureTextEntry;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.wrapper}>
        {label ? (
          <Text style={[styles.label, labelStyle]}>{label}</Text>
        ) : null}
        
        <View style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          containerStyle
        ]}>
          {icon && (
            <Image
              source={icon}
              style={[styles.icon, iconStyle as ImageStyle]}
              resizeMode="contain"
            />
          )}

          <TextInput
            style={[styles.input, inputStyle as TextStyle]}
            secureTextEntry={isPasswordField && !isPasswordVisible}
            placeholderTextColor="#9CA3AF"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...props}
          />

          {isPasswordField && (
            <TouchableOpacity
              onPress={() => setIsPasswordVisible((prev) => !prev)}
              activeOpacity={0.7}
            >
              <Image
                source={
                  isPasswordVisible
                    ? require("../assets/icons/eye.png") 
                    : require("../assets/icons/hide.png") 
                }
                style={styles.showIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 12,
    width: "100%",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    color: "#111827",
    fontFamily: "Jakarta-Medium",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#F1F5F9",
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  inputFocused: {
    borderColor: "#3B82F6",
    backgroundColor: "#FFFFFF",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  icon: {
    width: 20,
    height: 20,
    marginRight: 12,
    opacity: 0.6,
    tintColor: "#6B7280",
  },
  showIcon: {
    width: 20,
    height: 20,
    marginLeft: 12,
    opacity: 0.6,
    tintColor: "#6B7280",
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#1F2937",
    fontFamily: "Jakarta-Regular",
    padding: 0,
  },
});

export default InputField;