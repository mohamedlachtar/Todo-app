import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "TASKS_V1";

export async function loadTasks() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTasks(tasks) {
  await AsyncStorage.setItem(KEY, JSON.stringify(tasks));
}
