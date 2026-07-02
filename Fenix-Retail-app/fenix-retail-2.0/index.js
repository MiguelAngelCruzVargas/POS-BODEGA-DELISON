import { registerRootComponent } from "expo";
import "./global.css";
import { NavigationContainer } from "@react-navigation/native";
import { TouchableWithoutFeedback, Keyboard, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import App from "./App";
import AuthProvider from "./providers/auth-provider";
import { SplashScreenController } from "./components/splash-screen-controller";
import LoginScreen from "./screens/Login";
import RegisterScreen from "./screens/Register";
import { useAuthContext } from "./hooks/use-auth-context";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

const Stack = createNativeStackNavigator();

const NAV_STATE_KEY = "NAVIGATION_STATE_V1";

function RootNavigator() {
  const { isLoggedIn, profile, isLoading } = useAuthContext();
  return (
    <SafeAreaProvider>
      <LinearGradient
        colors={["#3d18c3", "#4816bf"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback
          onPress={Platform.OS !== "web" ? () => Keyboard.dismiss() : null}
        >
          <SafeAreaView style={{ flex: 1 }}>
            <NavigationContainer
              onStateChange={(state) =>
                AsyncStorage.setItem(
                  NAV_STATE_KEY,
                  JSON.stringify(state),
                ).catch(() => {})
              }
              initialState={undefined}
            >
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isLoggedIn ? (
                  <>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                  </>
                ) : (
                  <Stack.Screen name="Main" component={App} />
                )}
              </Stack.Navigator>
            </NavigationContainer>
          </SafeAreaView>
        </TouchableWithoutFeedback>
      </LinearGradient>
    </SafeAreaProvider>
  );
}

function Root() {
  return (
    <AuthProvider>
      <SplashScreenController />
      <RootNavigator />
    </AuthProvider>
  );
}

registerRootComponent(Root);
