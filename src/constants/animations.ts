import { Easing } from 'react-native';

export const Anim = {
    // Durations (ms)
    fast: 150,
    normal: 250,
    slow: 400,
    splash: 800,

    // Press scale values
    pressScale: 0.97,
    pressScaleSubtle: 0.985,

    // Spring config
    spring: {
        tension: 100,
        friction: 8,
    },

    // Easing
    easeOut: Easing.out(Easing.cubic),
    easeInOut: Easing.inOut(Easing.cubic),
};
