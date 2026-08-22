import { useEffect, useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import { welcomeGreetings } from '../content/greetings';
import { CrossfadeText } from './CrossfadeText';

const ROTATE_INTERVAL = 2200;

type RotatingGreetingProps = {
  style?: StyleProp<TextStyle>;
};

/** Cycles "Welcome" through `welcomeGreetings`, reusing CrossfadeText's fade+rise transition. */
export function RotatingGreeting({ style }: RotatingGreetingProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((current) => (current + 1) % welcomeGreetings.length);
    }, ROTATE_INTERVAL);
    return () => clearInterval(id);
  }, []);

  return <CrossfadeText text={welcomeGreetings[index].word} style={style} />;
}
