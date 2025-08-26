import React, { useEffect, useState } from "react";
import { View, Image, StatusBar, StyleSheet, Text } from "react-native";
import * as Progress from "react-native-progress";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SplashScreen({ navigation }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let mounted = true;

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

    const run = async () => {
      const tasks = [200, 200, 200];
      for (let i = 0; i < tasks.length; i++) {
        await sleep(tasks[i]);
        if (!mounted) return;
        setProgress((i + 1) / tasks.length);
      }

      try {
        const isLoggedIn = await AsyncStorage.getItem("isLoggedIn");
        if (isLoggedIn === "true") {
          navigation.reset({ index: 0, routes: [{ name: "TodoList" }] });
        } else {
          navigation.reset({ index: 0, routes: [{ name: "Login" }] });
        }
      } catch {
        navigation.reset({ index: 0, routes: [{ name: "Login" }] });
      }
    };

    run();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <Image
        source={require("../../assets/bomi.png")}
        style={s.logo}
        resizeMode="contain"
      />
      <Progress.Bar
        progress={progress}
        width={220}
        color="#f07a03ff"
        style={{ marginTop: 12 }}
        backgroundColor="#eee"
        borderColor="#ffffff"
        borderRadius={2}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0101ff",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { width: 240, height: 130, marginBottom: 6 },
  caption: { marginTop: 8, color: "#666" },
});
