import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useFonts, Cinzel_400Regular, Cinzel_700Bold } from '@expo-google-fonts/cinzel';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
    let [fontsLoaded] = useFonts({
        Cinzel_400Regular,
        Cinzel_700Bold,
    });

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <>
            <StatusBar style="light" />
            <Tabs screenOptions={{
                headerStyle: {
                    backgroundColor: Colors.surface,
                    borderBottomWidth: 1,
                    borderBottomColor: Colors.border,
                },
                headerTintColor: Colors.primary,
                headerTitleStyle: {
                    fontFamily: 'Cinzel_700Bold',
                    fontSize: 24,
                },
                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopWidth: 1,
                    borderTopColor: Colors.border,
                    paddingBottom: 5,
                    height: 60,
                },
                tabBarActiveTintColor: Colors.tint,
                tabBarInactiveTintColor: Colors.tabIconDefault,
                tabBarLabelStyle: {
                    fontFamily: 'Cinzel_400Regular',
                    fontSize: 10,
                },
            }}>
                <Tabs.Screen
                    name="index"
                    options={{
                        title: 'Cards',
                        tabBarLabel: 'Cards',
                        headerTitle: 'SORCERY',
                        tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />,
                    }}
                />
                <Tabs.Screen
                    name="play"
                    options={{
                        title: 'Play',
                        tabBarLabel: 'Play',
                        headerShown: false, // Hide header for full screen immersion
                        tabBarIcon: ({ color, size }) => <Ionicons name="dice-outline" size={size} color={color} />,
                    }}
                />
                <Tabs.Screen
                    name="codex"
                    options={{
                        title: 'Codex',
                        tabBarLabel: 'Codex',
                        headerTitle: 'THE CODEX',
                        tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color} />,
                    }}
                />
                <Tabs.Screen
                    name="card/[id]"
                    options={{
                        // Hide this tab from the bar
                        href: null,
                        // Default options, dynamic title will be set by the screen
                        headerTitleStyle: { fontFamily: 'Cinzel_700Bold', fontSize: 20 },
                    }}
                />
            </Tabs>
        </>
    );
}
