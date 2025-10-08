import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { ButtonProps } from "../types/type";

const CustomButton = ({
  onPress,
  title,
  bgVariant = "primary",
  textVariant = "default",
  IconLeft,
  IconRight,
  className,
  style,
  ...props
}: ButtonProps) => {
  // Get background style based on variant
  const getBackgroundStyle = (): ViewStyle => {
    switch (bgVariant) {
      case "secondary":
        return styles.secondaryBg;
      case "danger":
        return styles.dangerBg;
      case "success":
        return styles.successBg;
      case "outline":
        return styles.outlineBg;
      default:
        return styles.primaryBg;
    }
  };

  // Get text style based on variant
  const getTextStyle = (): TextStyle => {
    switch (textVariant) {
      case "primary":
        return styles.primaryText;
      case "secondary":
        return styles.secondaryText;
      case "danger":
        return styles.dangerText;
      case "success":
        return styles.successText;
      default:
        return styles.defaultText;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        getBackgroundStyle(),
        style as ViewStyle
      ]}
      {...props}
    >
      {IconLeft && (
        <IconLeft style={styles.iconLeft} />
      )}
      <Text style={[styles.text, getTextStyle()]}>
        {title}
      </Text>
      {IconRight && (
        <IconRight style={styles.iconRight} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: "100%",
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  
  // Background Variants
  primaryBg: {
    backgroundColor: "#0286FF",
  },
  secondaryBg: {
    backgroundColor: "#6B7280",
  },
  dangerBg: {
    backgroundColor: "#EF4444",
  },
  successBg: {
    backgroundColor: "#10B981",
  },
  outlineBg: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    shadowOpacity: 0.05,
    elevation: 2,
  },

  // Text Styles
  text: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Jakarta-SemiBold",
    textAlign: "center",
  },
  defaultText: {
    color: "#FFFFFF",
  },
  primaryText: {
    color: "#1F2937",
  },
  secondaryText: {
    color: "#F9FAFB",
  },
  dangerText: {
    color: "#FEF2F2",
  },
  successText: {
    color: "#F0FDF4",
  },

  // Icon Styles
  iconLeft: {
    marginRight: 8,
    width: 20,
    height: 20,
  },
  iconRight: {
    marginLeft: 8,
    width: 20,
    height: 20,
  },
});

export default CustomButton;