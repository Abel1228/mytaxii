import { icons } from "@/constants";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm your MoonRide assistant. How can I help you with your ride today?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (inputText.trim() === "") return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");

    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getAIResponse(inputText),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  const getAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("price")) {
      return "Our pricing starts at 12 ETB per kilometer for Basic rides.";
    } else if (lowerMessage.includes("time")) {
      return "Drivers usually arrive within 3–7 minutes.";
    } else if (lowerMessage.includes("cancel")) {
      return "You can cancel your ride up to 2 minutes after booking.";
    } else if (lowerMessage.includes("driver")) {
      return "All drivers are verified professionals with clean records.";
    } else if (lowerMessage.includes("payment")) {
      return "We accept cash, cards, and mobile payments.";
    } else if (lowerMessage.includes("help")) {
      return "I'm here to help! Ask me anything about rides or payments.";
    } else {
      return "I can help you with pricing, booking, or driver info!";
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}
    >
      {!item.isUser && (
        <View style={styles.aiAvatar}>
          <Text style={styles.aiAvatarText}>🤖</Text>
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          item.isUser ? styles.userBubble : styles.aiBubble,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            item.isUser ? styles.userMessageText : styles.aiMessageText,
          ]}
        >
          {item.text}
        </Text>
        <Text
          style={[
            styles.timestamp,
            item.isUser ? styles.userTimestamp : styles.aiTimestamp,
          ]}
        >
          {formatTime(item.timestamp)}
        </Text>
      </View>
      {item.isUser && (
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>👤</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.aiIndicator}>
            <View style={styles.onlineDot} />
            <Text style={styles.aiName}>MoonRide Assistant</Text>
          </View>
          <Text style={styles.headerSubtitle}>AI Support • Always Online</Text>
        </View>
      </View>

      {/* Scrollable Chat */}
      <KeyboardAvoidingView
        style={styles.flexGrow}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90} // prevents overlap with tab bar
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* Input Section */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ask about rides, pricing, or support..."
              placeholderTextColor="#9CA3AF"
              multiline
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                inputText.trim() === "" && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={inputText.trim() === ""}
            >
              <Image
                source={icons.send}
                style={styles.sendIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Suggestions */}
          <View style={styles.suggestionsContainer}>
            <Text style={styles.suggestionsTitle}>Quick questions:</Text>
            <View style={styles.suggestionsRow}>
              <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => setInputText("What are your prices?")}
              >
                <Text style={styles.suggestionText}>💰 Prices</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => setInputText("How long for driver arrival?")}
              >
                <Text style={styles.suggestionText}>⏱️ ETA</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => setInputText("Payment methods?")}
              >
                <Text style={styles.suggestionText}>💳 Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFBFF" },
  flexGrow: { flex: 1 },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    elevation: 3,
  },
  headerContent: { alignItems: "center" },
  aiIndicator: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 8,
  },
  aiName: { fontSize: 18, fontFamily: "Jakarta-SemiBold", color: "#1F2937" },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Jakarta-Regular",
    color: "#6B7280",
  },
  messagesContent: { paddingVertical: 20, flexGrow: 1, paddingHorizontal: 16 },
  messageContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  userMessageContainer: { justifyContent: "flex-end" },
  aiMessageContainer: { justifyContent: "flex-start" },
  messageBubble: {
    maxWidth: "80%",
    padding: 16,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: "#3B82F6",
    borderBottomRightRadius: 6,
    marginLeft: 8,
  },
  aiBubble: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  messageText: { fontSize: 16, lineHeight: 22 },
  userMessageText: { color: "#FFFFFF" },
  aiMessageText: { color: "#1F2937" },
  timestamp: { fontSize: 12, marginTop: 4 },
  userTimestamp: { color: "#E5E7EB", textAlign: "right" },
  aiTimestamp: { color: "#9CA3AF" },
  aiAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  aiAvatarText: { fontSize: 16 },
  userAvatarText: { fontSize: 16, color: "#FFFFFF" },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F8FAFC",
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  sendButtonDisabled: { backgroundColor: "#9CA3AF" },
  sendIcon: { width: 20, height: 20, tintColor: "#FFFFFF" },
  suggestionsContainer: { marginTop: 12 },
  suggestionsTitle: { fontSize: 14, color: "#6B7280", marginBottom: 8 },
  suggestionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  suggestionChip: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  suggestionText: { fontSize: 14, color: "#4B5563" },
});

export default Chat;
