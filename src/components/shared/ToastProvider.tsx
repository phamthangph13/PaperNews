import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType>({
    success: () => {},
    error: () => {},
    info: () => {},
});

export const useToast = () => useContext(ToastContext);

let nextId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const show = useCallback((message: string, type: ToastType) => {
        const id = ++nextId;
        setToasts((prev) => [...prev, { id, message, type }]);
        // Auto-dismiss after 3s
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    const ctx: ToastContextType = {
        success: useCallback((msg: string) => show(msg, 'success'), [show]),
        error: useCallback((msg: string) => show(msg, 'error'), [show]),
        info: useCallback((msg: string) => show(msg, 'info'), [show]),
    };

    return (
        <ToastContext.Provider value={ctx}>
            {children}
            <ToastContainer toasts={toasts} />
        </ToastContext.Provider>
    );
}

function ToastContainer({ toasts }: { toasts: ToastItem[] }) {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={[styles.container, { top: insets.top + Spacing.sm }]}
            pointerEvents="none"
        >
            {toasts.map((t) => (
                <SingleToast key={t.id} item={t} />
            ))}
        </View>
    );
}

function SingleToast({ item }: { item: ToastItem }) {
    const theme = useTheme();
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
        ]).start();

        // Fade out before removal
        const timer = setTimeout(() => {
            Animated.parallel([
                Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
                Animated.timing(translateY, { toValue: -20, duration: 250, useNativeDriver: true }),
            ]).start();
        }, 2500);

        return () => clearTimeout(timer);
    }, []);

    const icons: Record<ToastType, string> = {
        success: '✓',
        error: '✕',
        info: 'ℹ',
    };

    const colors: Record<ToastType, string> = {
        success: theme.success,
        error: theme.error,
        info: theme.accent,
    };

    const accentColor = colors[item.type];

    return (
        <Animated.View
            style={[
                styles.toast,
                {
                    backgroundColor: theme.surfaceElevated,
                    borderLeftColor: accentColor,
                    opacity,
                    transform: [{ translateY }],
                    ...Platform.select({
                        web: {
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        },
                        default: {
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.15,
                            shadowRadius: 10,
                            elevation: 8,
                        },
                    }),
                },
            ]}
        >
            <Text style={[styles.icon, { color: accentColor }]}>{icons[item.type]}</Text>
            <Text style={[styles.message, { color: theme.text }]} numberOfLines={2}>
                {item.message}
            </Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: Spacing.lg,
        right: Spacing.lg,
        zIndex: 9999,
        alignItems: 'center',
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: 12,
        borderLeftWidth: 4,
        marginBottom: Spacing.sm,
        width: '100%',
        maxWidth: 420,
    },
    icon: {
        fontSize: 16,
        fontWeight: '700' as any,
        marginRight: Spacing.sm,
        width: 20,
        textAlign: 'center',
    },
    message: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium as any,
        flex: 1,
    },
});
