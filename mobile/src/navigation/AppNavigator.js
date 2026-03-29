import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/shared/ForgotPasswordScreen';
import { useAuth } from '../context/AuthContext';
import StudentDashboardScreen from '../screens/student/StudentDashboardScreen';
import PerformanceAnalyticsScreen from '../screens/student/PerformanceAnalyticsScreen';
import CollegeDashboardScreen from '../screens/college/CollegeDashboardScreen';
import SuperAdminDashboardScreen from '../screens/admin/SuperAdminDashboardScreen';
import TestsListScreen from '../screens/tests/TestsListScreen';
import ChapterTestScreen from '../screens/tests/ChapterTestScreen';
import MockTestScreen from '../screens/tests/MockTestScreen';
import ResultScreen from '../screens/tests/ResultScreen';
import { palette } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function RoleHomeScreen() {
  const { user } = useAuth();

  if (user?.role === 'college_admin') {
    return <CollegeDashboardScreen />;
  }

  if (user?.role === 'super_admin') {
    return <SuperAdminDashboardScreen />;
  }

  return <StudentDashboardScreen />;
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarStyle: {
          height: 70,
          paddingBottom: 10,
          paddingTop: 8
        },
        tabBarIcon: ({ color, size }) => {
          const icon =
            route.name === 'Home' ? 'home' : route.name === 'Tests' ? 'document-text' : 'stats-chart';
          return <Ionicons name={icon} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={RoleHomeScreen} />
      <Tab.Screen name="Tests" component={TestsListScreen} />
      <Tab.Screen name="Results" component={PerformanceAnalyticsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="ChapterTest" component={ChapterTestScreen} />
      <Stack.Screen name="MockTest" component={MockTestScreen} />
      <Stack.Screen name="Result" component={ResultScreen} />
    </Stack.Navigator>
  );
}
