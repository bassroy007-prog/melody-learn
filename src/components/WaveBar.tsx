import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

interface Props {
  index: number;
  color?: string;
}

export default function WaveBar({ index, color = '#7C6FE0' }: Props) {
  const heightAnim = useRef(new Animated.Value(4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(heightAnim, {
          toValue: 4 + Math.random() * 18,
          duration: 400 + index * 40,
          useNativeDriver: false,
        }),
        Animated.timing(heightAnim, {
          toValue: 4,
          duration: 400 + index * 40,
          useNativeDriver: false,
        }),
      ])
    );
    const timer = setTimeout(() => loop.start(), index * 70);
    return () => { clearTimeout(timer); loop.stop(); };
  }, []);

  return (
    <Animated.View
      style={{
        width: 4,
        height: heightAnim,
        borderRadius: 2,
        backgroundColor: color,
      }}
    />
  );
}
