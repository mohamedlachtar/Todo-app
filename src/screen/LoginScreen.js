import React, { useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  ToastAndroid,
  Alert,
} from "react-native";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function showError(msg) {
    if (Platform.OS === "android") {
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    } else {
      Alert.alert("Erreur", msg);
    }
  }

  function handleLogin() {
    if (email.trim() === "Admin" && password === "Admin") {
      navigation.reset({
        index: 0,
        routes: [{ name: "TodoList" }],
      });
    } else {
      showError("Identifiants invalides.");
    }
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>Connexion</Text>

      <Text style={s.label}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        autoCapitalize="none"
        returnKeyType="next"
        style={s.input}
      />

      <Text style={s.label}>Mot de passe</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        style={s.input}
      />

      <TouchableOpacity style={s.loginBtn} onPress={handleLogin}>
        <Text style={s.loginTxt}>Se connecter</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
    textAlign: "center",
  },
  label: { marginTop: 10, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fafafa",
    marginTop: 6,
  },
  loginBtn: {
    backgroundColor: "#1e90ff",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  loginTxt: { color: "#fff", fontWeight: "800" },
});
