import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../src/hooks/useTheme';
import { useAuthStore } from '../src/store/authStore';
import { hasSeenOnboarding } from '../src/services/onboardingStorage';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';
import { ToastProvider } from '../src/components/shared/ToastProvider';
import { ConfirmProvider } from '../src/components/shared/ConfirmDialog';

/**
 * Auth-aware root layout with onboarding support.
 *
 * Flow:
 * 1. On mount → show branded splash while restoring session + checking onboarding.
 * 2. Once ready → redirect:
 *      • First-time user (never seen onboarding) → /onboarding
 *      • Not authenticated → /(auth)/login
 *      • Authenticated + on auth/splash/onboarding → /(tabs)
 */
export default function RootLayout() {
    const theme = useTheme();
    const router = useRouter();
    const segments = useSegments();

    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const restoreSession = useAuthStore((s) => s.restoreSession);

    const [isReady, setIsReady] = useState(false);
    const [onboardingSeen, setOnboardingSeen] = useState(true); // default true to avoid flash

    // ── 1. Restore session + check onboarding on mount ───────
    useEffect(() => {
        (async () => {
            const [, seen] = await Promise.all([
                restoreSession(),
                hasSeenOnboarding(),
            ]);
            setOnboardingSeen(seen);
            setIsReady(true);
        })();
    }, []);

    // ── 2. Redirect based on state ───────────────────────────
    useEffect(() => {
        if (!isReady) return;

        // Re-read from storage each time so we catch updates from onboarding screen
        (async () => {
            const seen = await hasSeenOnboarding();
            if (seen !== onboardingSeen) setOnboardingSeen(seen);

            const inAuthGroup = segments[0] === '(auth)';
            const inOnboarding = segments[0] === 'onboarding';
            const inSplash = segments[0] === 'splash' || !segments[0];

            // First-time user → show onboarding
            if (!seen && !inOnboarding) {
                router.replace('/onboarding');
                return;
            }

            // Already completed onboarding but not authenticated
            if (seen && !isAuthenticated && !inAuthGroup && !inOnboarding) {
                router.replace('/(auth)/login');
                return;
            }

            // Authenticated but still on entry screens → go to tabs
            if (isAuthenticated && (inAuthGroup || inSplash || inOnboarding)) {
                router.replace('/(tabs)');
            }
        })();
    }, [isReady, isAuthenticated, segments]);

    // ── 3. While loading, show inline splash ─────────────────
    if (!isReady) {
        return (
            <>
                <StatusBar style="dark" />
                <InlineSplash />
            </>
        );
    }

    // ── 4. Ready → render the navigation stack ───────────────
    return (
        <ToastProvider>
            <ConfirmProvider>
                <StatusBar style="dark" />
                <Stack
                    screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: theme.bg },
                        animation: 'fade',
                    }}
                >
                    <Stack.Screen name="onboarding" />
                    <Stack.Screen name="splash" />
                    <Stack.Screen name="(auth)" />
                    <Stack.Screen
                        name="(tabs)"
                        options={{ animation: 'slide_from_right' }}
                    />
                    <Stack.Screen
                        name="(author)"
                        options={{ animation: 'slide_from_right' }}
                    />
                    <Stack.Screen
                        name="(admin)"
                        options={{ animation: 'slide_from_right' }}
                    />
                    <Stack.Screen
                        name="article/[id]"
                        options={{ animation: 'slide_from_right' }}
                    />
                    <Stack.Screen
                        name="author-profile/[id]"
                        options={{ animation: 'slide_from_right' }}
                    />
                </Stack>
            </ConfirmProvider>
        </ToastProvider>
    );
}

// ── Inline splash (avoids circular import) ───────────────────
function InlineSplash() {
    const theme = useTheme();
    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const slideAnim = React.useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <View style={[splashStyles.container, { backgroundColor: theme.bg }]}>
            <Animated.View
                style={{
                    alignItems: 'center',
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                }}
            >
                <Text style={[splashStyles.brand, { color: theme.text }]}>
                    PaperNews
                </Text>
                <View style={[splashStyles.accent, { backgroundColor: theme.accent }]} />
                <Text style={[splashStyles.tagline, { color: theme.secondary }]}>
                    Tin tức chất lượng, mỗi ngày
                </Text>
            </Animated.View>
        </View>
    );
}

const splashStyles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    brand: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['4xl'],
        fontWeight: FontWeight.bold,
        letterSpacing: -1,
    },
    accent: {
        width: 40,
        height: 3,
        borderRadius: 2,
        marginTop: Spacing.md,
        marginBottom: Spacing.md,
    },
    tagline: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.regular,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
});
