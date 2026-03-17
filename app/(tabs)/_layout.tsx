import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';

type TabIconName = keyof typeof Ionicons.glyphMap;

interface TabItemProps {
    label: string;
    iconName: TabIconName;
    iconNameFocused: TabIconName;
    focused: boolean;
}

function TabItem({ label, iconName, iconNameFocused, focused }: TabItemProps) {
    const theme = useTheme();
    const color = focused ? theme.accent : theme.muted;

    return (
        <View style={styles.tabItem}>
            <Ionicons name={focused ? iconNameFocused : iconName} size={22} color={color} />
            <Text
                style={[
                    styles.tabLabel,
                    {
                        color,
                        fontWeight: focused ? FontWeight.semibold : FontWeight.regular,
                    },
                ]}
            >
                {label}
            </Text>
            {focused && <View style={[styles.activeIndicator, { backgroundColor: theme.accent }]} />}
        </View>
    );
}

export default function TabLayout() {
    const theme = useTheme();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.surface,
                    borderTopColor: theme.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    height: Platform.OS === 'ios' ? 84 : 64,
                    paddingTop: 8,
                    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
                    elevation: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                },
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabItem label="Trang chủ" iconName="home-outline" iconNameFocused="home" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="search"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabItem label="Tìm kiếm" iconName="search-outline" iconNameFocused="search" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="bookmarks"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabItem label="Đã lưu" iconName="bookmark-outline" iconNameFocused="bookmark" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabItem label="Tài khoản" iconName="person-outline" iconNameFocused="person" focused={focused} />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        position: 'relative',
        minWidth: 64,
    },
    tabLabel: {
        fontFamily: FontFamily.sans,
        fontSize: 10,
        textAlign: 'center',
        letterSpacing: 0.2,
    },
    activeIndicator: {
        position: 'absolute',
        top: -8,
        width: 20,
        height: 3,
        borderRadius: 2,
    },
});
