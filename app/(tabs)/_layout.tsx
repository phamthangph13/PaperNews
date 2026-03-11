import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '../../src/hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';

function TabBarLabel({ label, focused }: { label: string; focused: boolean }) {
    const theme = useTheme();
    return (
        <Text
            style={[
                styles.tabLabel,
                {
                    color: focused ? theme.text : theme.muted,
                    fontWeight: focused ? FontWeight.semibold : FontWeight.regular,
                },
            ]}
        >
            {label}
        </Text>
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
                    height: 60,
                    paddingTop: Spacing.xs,
                    paddingBottom: Spacing.sm,
                },
                tabBarShowLabel: true,
                tabBarIconStyle: { display: 'none' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    tabBarLabel: ({ focused }) => <TabBarLabel label="Trang chủ" focused={focused} />,
                }}
            />
            <Tabs.Screen
                name="search"
                options={{
                    tabBarLabel: ({ focused }) => <TabBarLabel label="Tìm kiếm" focused={focused} />,
                }}
            />
            <Tabs.Screen
                name="bookmarks"
                options={{
                    tabBarLabel: ({ focused }) => <TabBarLabel label="Đã lưu" focused={focused} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    tabBarLabel: ({ focused }) => <TabBarLabel label="Tài khoản" focused={focused} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        textAlign: 'center',
    },
});
