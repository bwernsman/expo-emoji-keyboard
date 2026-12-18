import type { TextStyle, ViewStyle } from "react-native";

export type EmojiKeyboardHandle = {
  focus: () => void;
  blur: () => void;
  clear: () => void;
};

export type EmojiKeyboardProps = {
  keyboardAppearance?: "default" | "light" | "dark";
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onError?: (error: unknown) => void;
  pointerEvents?: "box-none" | "none" | "box-only" | "auto";
  style?: TextStyle | ViewStyle;
};

export type NativeChangeEvent = {
  nativeEvent?: { text?: string };
  text?: string;
};
