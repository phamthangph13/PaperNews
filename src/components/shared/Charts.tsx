import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

// ═══════════════════════════════════════════════
//  Donut Chart  –  pure RN Views, no SVG library
// ═══════════════════════════════════════════════

export interface DonutSegment {
    label: string;
    value: number;
    color: string;
}

interface DonutChartProps {
    segments: DonutSegment[];
    size?: number;
    strokeWidth?: number;
    centerLabel?: string;
    centerValue?: string | number;
}

/**
 * Renders a simulated donut chart using stacked quarter-circle Views.
 * Since RN doesn't support conic-gradient, we draw each segment as a
 * coloured progress bar inside a rounded container.
 *
 * Fallback strategy: shows a stacked bar ring + a legend below.
 */
export function DonutChart({
    segments,
    size = 180,
    strokeWidth = 18,
    centerLabel,
    centerValue,
}: DonutChartProps) {
    const theme = useTheme();
    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

    // Build cumulative angles
    const segmentData = segments.map((seg) => ({
        ...seg,
        percent: (seg.value / total) * 100,
    }));

    const innerSize = size - strokeWidth * 2;

    return (
        <View style={styles.donutContainer}>
            {/* Donut ring – stacked bar representation */}
            <View
                style={[
                    styles.donutRing,
                    {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        borderWidth: strokeWidth,
                        borderColor: theme.borderLight,
                    },
                ]}
            >
                {/* Center text */}
                <View style={[styles.donutCenter, { width: innerSize, height: innerSize, borderRadius: innerSize / 2 }]}>
                    {centerValue !== undefined && (
                        <Text style={[styles.donutCenterValue, { color: theme.text }]}>{centerValue}</Text>
                    )}
                    {centerLabel && (
                        <Text style={[styles.donutCenterLabel, { color: theme.muted }]}>{centerLabel}</Text>
                    )}
                </View>
            </View>

            {/* Stacked bar below donut - visual representation */}
            <View style={[styles.stackedBar, { width: size }]}>
                {segmentData.map((seg, i) => (
                    <View
                        key={i}
                        style={[
                            styles.stackedSegment,
                            {
                                flex: seg.percent,
                                backgroundColor: seg.color,
                                borderTopLeftRadius: i === 0 ? 4 : 0,
                                borderBottomLeftRadius: i === 0 ? 4 : 0,
                                borderTopRightRadius: i === segmentData.length - 1 ? 4 : 0,
                                borderBottomRightRadius: i === segmentData.length - 1 ? 4 : 0,
                            },
                        ]}
                    />
                ))}
            </View>

            {/* Legend */}
            <View style={styles.legendGrid}>
                {segmentData.map((seg, i) => (
                    <View key={i} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                        <View style={styles.legendText}>
                            <Text style={[styles.legendValue, { color: theme.text }]}>{seg.value}</Text>
                            <Text style={[styles.legendLabel, { color: theme.muted }]}>{seg.label}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
}

// ═══════════════════════════════════════════════
//  Horizontal Bar Chart
// ═══════════════════════════════════════════════

export interface BarItem {
    label: string;
    value: number;
    color?: string;
}

interface HorizontalBarChartProps {
    items: BarItem[];
    maxValue?: number;
    barHeight?: number;
    showValues?: boolean;
    accentColor?: string;
}

export function HorizontalBarChart({
    items,
    maxValue,
    barHeight = 10,
    showValues = true,
    accentColor,
}: HorizontalBarChartProps) {
    const theme = useTheme();
    const max = maxValue || Math.max(...items.map((i) => i.value), 1);
    const defaultColor = accentColor || theme.accent;

    return (
        <View style={styles.barChartContainer}>
            {items.map((item, idx) => {
                const pct = Math.min((item.value / max) * 100, 100);
                const color = item.color || defaultColor;
                return (
                    <View key={idx} style={styles.barRow}>
                        <View style={styles.barLabelRow}>
                            <Text style={[styles.barLabel, { color: theme.text }]} numberOfLines={1}>
                                {item.label}
                            </Text>
                            {showValues && (
                                <Text style={[styles.barValue, { color: theme.muted }]}>{item.value}</Text>
                            )}
                        </View>
                        <View style={[styles.barTrack, { height: barHeight, backgroundColor: theme.borderLight }]}>
                            <View
                                style={[
                                    styles.barFill,
                                    {
                                        width: `${pct}%`,
                                        height: barHeight,
                                        backgroundColor: color,
                                    },
                                ]}
                            />
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

// ═══════════════════════════════════════════════
//  Mini Stat Card with colored accent stripe
// ═══════════════════════════════════════════════

interface MiniStatProps {
    label: string;
    value: string | number;
    color: string;
    subtitle?: string;
}

export function MiniStat({ label, value, color, subtitle }: MiniStatProps) {
    const theme = useTheme();
    return (
        <View style={[styles.miniStat, { backgroundColor: theme.card, borderLeftColor: color }]}>
            <Text style={[styles.miniStatValue, { color: theme.text }]}>{value}</Text>
            <Text style={[styles.miniStatLabel, { color: theme.muted }]}>{label}</Text>
            {subtitle && <Text style={[styles.miniStatSub, { color }]}>{subtitle}</Text>}
        </View>
    );
}

// ═══════════════════════════════════════════════
//  Styles
// ═══════════════════════════════════════════════

const styles = StyleSheet.create({
    /* Donut */
    donutContainer: {
        alignItems: 'center',
        paddingVertical: Spacing.md,
    },
    donutRing: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    donutCenter: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    donutCenterValue: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
    },
    donutCenterLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    stackedBar: {
        flexDirection: 'row',
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
    },
    stackedSegment: {
        height: 8,
    },
    legendGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: Spacing.md,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 100,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: Spacing.xs,
    },
    legendText: {
        flexDirection: 'column',
    },
    legendValue: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
    legendLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
    },

    /* Horizontal Bar Chart */
    barChartContainer: {
        paddingVertical: Spacing.xs,
    },
    barRow: {
        marginBottom: Spacing.md,
    },
    barLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xxs,
    },
    barLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        flex: 1,
    },
    barValue: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        marginLeft: Spacing.sm,
    },
    barTrack: {
        borderRadius: 5,
        overflow: 'hidden',
    },
    barFill: {
        borderRadius: 5,
    },

    /* Mini Stat */
    miniStat: {
        flex: 1,
        borderRadius: 12,
        borderLeftWidth: 4,
        padding: Spacing.md,
        marginHorizontal: Spacing.xxs,
    },
    miniStatValue: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        marginBottom: 2,
    },
    miniStatLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    miniStatSub: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.xxs,
        fontWeight: FontWeight.semibold,
        marginTop: 4,
    },
});
