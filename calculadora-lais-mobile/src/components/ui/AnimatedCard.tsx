import React, { ReactNode, useEffect } from 'react';
import { ViewStyle, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
  FadeInDown,
  SlideInRight,
} from 'react-native-reanimated';

interface AnimatedCardProps {
  children: ReactNode;
  index?: number;
  style?: ViewStyle;
  animation?: 'fadeIn' | 'slideUp' | 'slideRight' | 'scale';
  delay?: number;
}

export function AnimatedCard({
  children,
  index = 0,
  style,
  animation = 'slideUp',
  delay,
}: AnimatedCardProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const translateX = useSharedValue(30);
  const scale = useSharedValue(0.95);

  const calculatedDelay = delay ?? index * 100;

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });
      translateY.value = withSpring(0, { damping: 15, stiffness: 100 });
      translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
      scale.value = withSpring(1, { damping: 15, stiffness: 100 });
    }, calculatedDelay);

    return () => clearTimeout(timeout);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    switch (animation) {
      case 'fadeIn':
        return {
          opacity: opacity.value,
        };
      case 'slideUp':
        return {
          opacity: opacity.value,
          transform: [{ translateY: translateY.value }],
        };
      case 'slideRight':
        return {
          opacity: opacity.value,
          transform: [{ translateX: translateX.value }],
        };
      case 'scale':
        return {
          opacity: opacity.value,
          transform: [{ scale: scale.value }],
        };
      default:
        return {
          opacity: opacity.value,
        };
    }
  });

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

// Pre-defined entering animations for simpler use cases
export const enteringAnimations = {
  fadeInDown: FadeInDown.duration(400).easing(Easing.out(Easing.ease)),
  fadeIn: FadeIn.duration(300),
  slideInRight: SlideInRight.duration(300),
};
