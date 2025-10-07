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
  const [isFocused, setIsFocused] = useState(false);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.wrapper}>
        {label ? (
          <Text style={[styles.label, labelStyle]}>{label}</Text>
        ) : null}

        <View
          style={[
            styles.inputContainer,
            isFocused && styles.inputFocused,
            containerStyle as ViewStyle,
          ]}
        >
          {icon && (
            <Image
              source={icon}
              style={[styles.icon, iconStyle as ImageStyle]}
              resizeMode="contain"
            />
          )}

          <TextInput
            style={[styles.input, inputStyle as TextStyle]}
            secureTextEntry={secureTextEntry}
            // onFocus={() => setIsFocused(true)}
            // onBlur={() => setIsFocused(false)}
            placeholderTextColor="#9CA3AF"
            {...props}
          />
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
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#F5F5F5",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  inputFocused: {
    borderColor: "#2563EB",
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 10,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: "#1F2937",
  },
});

export default InputField;
