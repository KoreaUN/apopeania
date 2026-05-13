import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import InputScreen from './src/screens/InputScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#4A90E2',
            tabBarInactiveTintColor: '#BBBBBB',
            tabBarStyle: {
              backgroundColor: '#FFFFFF',
              borderTopWidth: 1,
              borderTopColor: '#F0F0F0',
              height: 60,
              paddingBottom: 8,
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
            },
            headerStyle: {
              backgroundColor: '#FFFFFF',
              elevation: 0,
              shadowOpacity: 0,
              borderBottomWidth: 1,
              borderBottomColor: '#F0F0F0',
            },
            headerTitleStyle: {
              fontWeight: '700',
              fontSize: 17,
              color: '#1A1A1A',
            },
          }}
        >
          <Tab.Screen
            name="입력"
            component={InputScreen}
            options={{
              title: '지출 입력',
              tabBarLabel: '입력',
              tabBarIcon: ({ color, size }) => (
                <Text style={{ fontSize: size - 2, color }}>✏️</Text>
              ),
            }}
          />
          <Tab.Screen
            name="내역"
            component={HistoryScreen}
            options={{
              title: '지출 내역',
              tabBarLabel: '내역',
              tabBarIcon: ({ color, size }) => (
                <Text style={{ fontSize: size - 2, color }}>📋</Text>
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
