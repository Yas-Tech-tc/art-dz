import { StyleSheet, Text } from "react-native";
import { colors, fonts } from "../theme";

const variants = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  bold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 23 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 1, textTransform: "uppercase" },
});

export default function AppText({ variant = "body", color = colors.night, style, ...props }) {
  return <Text style={[variants[variant], { color }, style]} {...props} />;
}