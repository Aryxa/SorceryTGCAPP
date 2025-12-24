import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    interpolate,
    Extrapolate,
    withTiming,
    withRepeat,
    withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const MAX_ROTATION = 10; // degrees

export default function ParallaxCard({ imageSource, isFoil, style }) {
    const rotateX = useSharedValue(0);
    const rotateY = useSharedValue(0);

    // Foil shimmer animation
    const shimmerPosition = useSharedValue(-1);

    React.useEffect(() => {
        if (isFoil) {
            // Continuous subtle shimmer for foil cards
            shimmerPosition.value = withRepeat(
                withSequence(
                    withTiming(2, { duration: 2500 }),
                    withTiming(-1, { duration: 0 }) // Reset instantly
                ),
                -1, // Infinite repeat
                false
            );
        }
    }, [isFoil]);

    const gesture = Gesture.Pan()
        .onBegin(() => {
            // Store initial values if needed, or just let translation handle it from 0
        })
        .onUpdate((event) => {
            // Use translation instead of absolute coordinates to prevent snapping
            // This makes the movement relative to where the user started touching
            const MAX_TILT = 20; // Increase range slightly for better feel

            // X translation rotates around Y axis
            // Y translation rotates around X axis
            rotateX.value = interpolate(event.translationY, [-150, 150], [MAX_ROTATION, -MAX_ROTATION], Extrapolate.CLAMP);
            rotateY.value = interpolate(event.translationX, [-150, 150], [-MAX_ROTATION, MAX_ROTATION], Extrapolate.CLAMP);
        })
        .onFinalize(() => {
            rotateX.value = withSpring(0);
            rotateY.value = withSpring(0);
        });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { perspective: 400 },
                { rotateX: `${rotateX.value}deg` },
                { rotateY: `${rotateY.value}deg` },
            ],
        };
    });

    const shimmerStyle = useAnimatedStyle(() => {
        if (!isFoil) return {};

        // Smoother tilt shift
        const tiltShift = (rotateY.value / MAX_ROTATION) * 100;

        return {
            transform: [
                { translateX: interpolate(shimmerPosition.value, [-1, 2], [-100, 100]) + tiltShift }
            ],
            // Stronger opacity for visibility
            opacity: interpolate(Math.abs(rotateX.value) + Math.abs(rotateY.value), [0, 10], [0.5, 0.9]),
        };
    });

    return (
        <GestureDetector gesture={gesture}>
            <Animated.View style={[style, animatedStyle, styles.container]}>
                <Animated.Image
                    source={imageSource}
                    style={[styles.image, StyleSheet.absoluteFillObject]}
                    resizeMode="cover"
                />

                {isFoil && (
                    <Animated.View style={[StyleSheet.absoluteFillObject, styles.foilContainer]}>
                        <Animated.View style={[StyleSheet.absoluteFillObject, shimmerStyle]}>
                            <LinearGradient
                                colors={[
                                    'transparent',
                                    'rgba(255, 180, 0, 0.5)', // Richer Gold (Saturated)
                                    'rgba(255, 255, 255, 0.7)', // Brighter highlight
                                    'rgba(0, 200, 255, 0.5)', // Richer Cyan (Saturated)
                                    'transparent'
                                ]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0.5 }} // Angled gradient
                                style={{ width: '250%', height: '250%', marginLeft: '-75%', marginTop: '-75%' }}
                            />
                        </Animated.View>
                    </Animated.View>
                )}
            </Animated.View>
        </GestureDetector>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        borderRadius: 18,
        backgroundColor: '#000',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    foilContainer: {
        zIndex: 2,
        mixBlendMode: 'overlay',
    }
});
