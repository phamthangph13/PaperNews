import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { Icon, IconName } from './Icon';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

interface AppHeaderProps {
    title?: string;
    showBack?: boolean;
    leftIcon?: IconName;
    rightIcon?: IconName;
    rightIcon2?: IconName;
    rightText?: string;
    rightComponent?: React.ReactNode;
    onLeftPress?: () => void;
    onRightPress?: () => void;
    onRight2Press?: () => void;
    transparent?: boolean;
    lightContent?: boolean;
}

export function AppHeader({
    title,
    showBack,
    leftIcon,
    rightIcon,
    rightIcon2,
    rightText,
    rightComponent,
    onLeftPress,
    onRightPress,
    onRight2Press,
    transparent = false,
    lightContent = false,
}: AppHeaderProps) {
    const theme = useTheme();
    const router = useRouter();

    const resolvedLeftIcon: IconName | undefined = showBack ? 'arrow-back' : leftIcon;
    const resolvedOnLeftPress = showBack
        ? () => { router.canGoBack() ? router.back() : router.replace('/'); }
        : onLeftPress;
    const textColor = lightContent ? '#FFFFFF' : theme.text;
    const iconColor = lightContent ? '#FFFFFF' : theme.text;

    return (
        <View style={[
            styles.header,
            !transparent && { backgroundColor: theme.bg, borderBottomColor: theme.borderLight, borderBottomWidth: StyleSheet.hairlineWidth },
        ]}>
            <View style={styles.headerLeft}>
                {resolvedLeftIcon && resolvedOnLeftPress && (
                    <TouchableOpacity onPress={resolvedOnLeftPress} style={styles.headerIconBtn} activeOpacity={0.6}>
                        <Icon name={resolvedLeftIcon} size={24} color={iconColor} />
                    </TouchableOpacity>
                )}
            </View>
            {title ? (
                <Text style={[styles.headerTitle, { color: textColor }]} numberOfLines={1}>{title}</Text>
            ) : (
                <View style={{ flex: 1 }} />
            )}
            <View style={styles.headerRight}>
                {rightIcon2 && onRight2Press && (
                    <TouchableOpacity onPress={onRight2Press} style={styles.headerIconBtn} activeOpacity={0.6}>
                        <Icon name={rightIcon2} size={22} color={iconColor} />
                    </TouchableOpacity>
                )}
                {rightText && onRightPress ? (
                    <TouchableOpacity onPress={onRightPress} style={styles.headerIconBtn} activeOpacity={0.6}>
                        <Text style={[styles.headerRightText, { color: theme.accent }]}>{rightText}</Text>
                    </TouchableOpacity>
                ) : rightIcon && onRightPress ? (
                    <TouchableOpacity onPress={onRightPress} style={styles.headerIconBtn} activeOpacity={0.6}>
                        <Icon name={rightIcon} size={22} color={iconColor} />
                    </TouchableOpacity>
                ) : rightComponent ? rightComponent : null}
            </View>
        </View>
    );
}

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 4;

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: STATUSBAR_HEIGHT,
        paddingHorizontal: Spacing.sm,
        paddingBottom: Spacing.sm,
        minHeight: STATUSBAR_HEIGHT + 48,
    },
    headerLeft: {
        width: 48,
        alignItems: 'flex-start',
    },
    headerTitle: {
        flex: 1,
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        textAlign: 'center',
    },
    headerRight: {
        width: 96,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    headerIconBtn: {
        padding: Spacing.sm,
        borderRadius: 10,
    },
    headerRightText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
    },
});
