import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import AppImage from "./AppImage";
import AppText from "./AppText";
import { colors, radius } from "../theme";

export default function ProductGallery({ images, alt }) {
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = images.length > 0 ? images : [null];

  useEffect(() => {
    setActiveIndex(0);
    listRef.current?.scrollToOffset?.({ offset: 0, animated: false });
  }, [images]);

  function selectSlide(index) {
    setActiveIndex(index);
    listRef.current?.scrollToIndex?.({ index, animated: true });
  }

  return (
    <View>
      <View style={styles.wrap}>
        <FlatList
          ref={listRef}
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(uri, index) => `${uri ?? "none"}-${index}`}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / width);
            setActiveIndex(idx);
          }}
          renderItem={({ item }) => (
            <AppImage uri={item} alt={alt} style={{ width, height: width * 0.92 }} />
          )}
        />

        {slides.length > 1 && (
          <View style={styles.badge}>
            <AppText variant="caption" color={colors.white}>
              {activeIndex + 1} / {slides.length}
            </AppText>
          </View>
        )}
      </View>

      {images.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {images.map((uri, index) => (
            <Pressable
              key={`${uri}-${index}`}
              onPress={() => selectSlide(index)}
              style={[styles.thumb, index === activeIndex && styles.thumbActive]}
            >
              <AppImage uri={uri} alt={`${alt} ${index + 1}`} style={styles.thumbImg} />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative", backgroundColor: colors.cream },
  badge: {
    position: "absolute",
    bottom: 12,
    right: 16,
    backgroundColor: "rgba(30, 42, 74, 0.78)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  thumbs: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  thumbActive: { borderColor: colors.terracotta },
  thumbImg: { width: "100%", height: "100%" },
});
