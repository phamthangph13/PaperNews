import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
    window: { width, height },
    contentPadding: 20,
    headerHeight: 56,
    tabBarHeight: 60,
    isSmallDevice: width < 375,
};
