import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import SplashScreen from "./src/screen/SplashScreen";
import LoginScreen from "./src/screen/LoginScreen";
import TodoFormScreen from "./src/screen/TodoFormScreen";
import TodoListScreen from "./src/screen/TodoListScreen";
import { TasksProvider } from "./src/store/tasksContext";

const Stack = createStackNavigator();

export default function App() {
  return (
    <TasksProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />

          {/* réactiver l'en-tête pour ces écrans */}
          <Stack.Screen
            name="TodoList"
            component={TodoListScreen}
            options={{ headerShown: true, title: "Todo App" }}
          />
          <Stack.Screen
            name="TodoForm"
            component={TodoFormScreen}
            options={{ headerShown: true, title: "Tâche" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </TasksProvider>
  );
}
