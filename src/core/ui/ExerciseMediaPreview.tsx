import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { theme } from '../theme/theme';
import { MediaImage } from './MediaImage';

interface Props {
  imageUri?: string;
  fallbackImageUri?: string;
  videoUri?: string | null;
  style?: StyleProp<ViewStyle>;
}

export const ExerciseMediaPreview = ({ imageUri, fallbackImageUri, videoUri, style }: Props) => {
  const player = useVideoPlayer(videoUri ? { uri: videoUri } : null, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.showNowPlayingNotification = false;
    instance.staysActiveInBackground = false;
    instance.play();
  });

  return (
    <View style={[styles.container, style]}>
      <MediaImage
        primaryUri={fallbackImageUri ?? imageUri}
        fallbackUri={fallbackImageUri ? imageUri : undefined}
        style={StyleSheet.absoluteFillObject}
      />
      {videoUri ? (
        <VideoView
          player={player}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          nativeControls={false}
          playsInline
          allowsPictureInPicture={false}
          requiresLinearPlayback
          surfaceType="textureView"
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: theme.colors.bgSecondary,
    borderRadius: theme.radii.md,
  },
});