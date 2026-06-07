import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

interface Props {
  x: number;
  color: string;
  delay: number;
  size: number;
  round?: boolean;
}

export default function ConfettiPiece({ x, color, delay, size, round }: Props) {
  const fall = useRef(new Animated.Value(-10)).current;
  const op = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fall, { toValue: 500, duration: 1600, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: x,
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: round ? size / 2 : 2,
        transform: [{ translateY: fall }],
        opacity: op,
      }}
    />
  );
}
