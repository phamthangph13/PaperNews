import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../src/hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';

/**
 * Splash screen — display only.
 * Navigation is handled by the root _layout.tsx auth guard.
 */
export default function SplashScreen() {
    const theme = useTheme();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;
    const taglineFade = useRef(new Animated.Value(0)).current;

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

        setTimeout(() => {
            Animated.timing(taglineFade, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }).start();
        }, 500);
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                <Text style={[styles.brand, { color: theme.text }]}>
                    PaperNews
                </Text>

                <View style={[styles.accent, { backgroundColor: theme.accent }]} />

                <Animated.Text
                    style={[
                        styles.tagline,
                        { color: theme.secondary, opacity: taglineFade },
                    ]}
                >
                    Tin tức chất lượng, mỗi ngày
                </Animated.Text>
            </Animated.View>

            <Animated.Text
                style={[
                    styles.footer,
                    { color: theme.muted, opacity: taglineFade },
                ]}
            >
                © 2026 PaperNews
            </Animated.Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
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
    footer: {
        position: 'absolute',
        bottom: Spacing['3xl'],
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        letterSpacing: 0.5,
    },
});
