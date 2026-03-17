import { useMemo, useState } from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

interface Props {
  primaryUri?: string;
  fallbackUri?: string;
  style: StyleProp<ImageStyle>;
}

const DEFAULT_MEDIA = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Air_Bike/0.jpg';

export const MediaImage = ({ primaryUri, fallbackUri, style }: Props) => {
  const sources = useMemo(
    () => [primaryUri, fallbackUri].filter((item): item is string => Boolean(item)),
    [fallbackUri, primaryUri],
  );
  const [index, setIndex] = useState(0);

  if (sources.length === 0) {
    return <Image source={undefined} style={style} />;
  }

  return (
    <Image
      source={{ uri: sources[Math.min(index, sources.length - 1)] }}
      style={style}
      onError={() => {
        setIndex((prev) => Math.min(prev + 1, sources.length - 1));
      }}
    />
  );
};
