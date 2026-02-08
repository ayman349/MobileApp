import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LoginForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = () => {
    Alert.alert(username === "user" && password === "123" ? "Success" : "Fail");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={"dark-content"} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={70}
      >
        <Header heading="Login Form" />
        <View style={styles.inputs}>
          <InputText
            value={username}
            onChangeText={setUsername}
            placeholder="Username"
          />
          <InputText
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secure
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface InputTextProps {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secure?: boolean;
}

const InputText = ({
  value,
  onChangeText,
  placeholder,
  secure = false,
}: InputTextProps) => (
  <TextInput
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    placeholderTextColor="#888"
    secureTextEntry={secure}
    autoCorrect={false}
    style={styles.input}
  />
);

const Header = ({ heading }: { heading: string }) => {
  return (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
      }}
    >
      <Text
        style={{
          fontSize: 20,
          padding: 10,
          fontWeight: "bold",
        }}
      >
        {heading}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inputs: {
    gap: 12,
    marginBottom: 16,
  },
  input: {
    width: 300,
    padding: 14,
    fontSize: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    color: "#333",
  },
  button: {
    backgroundColor: "blue",
    padding: 14,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

export default LoginForm;
