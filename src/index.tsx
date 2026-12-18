import {
  requireNativeViewManager,
  requireOptionalNativeModule,
} from "expo-modules-core";
import React, { useImperativeHandle, useRef } from "react";
import { Platform, TextInput, type TextInputProps } from "react-native";

import {
  type EmojiKeyboardHandle,
  type EmojiKeyboardProps,
  type NativeChangeEvent,
} from "./EmojiKeyboardView.types";

export type {
  EmojiKeyboardHandle,
  EmojiKeyboardProps,
} from "./EmojiKeyboardView.types";

type NativeEmojiKeyboardProps = Omit<
  EmojiKeyboardProps,
  "onBlur" | "onChangeText" | "onError" | "onFocus"
> & {
  onEmojiBlur?: () => void;
  onEmojiChange?: (event: NativeChangeEvent) => void;
  onEmojiFocus?: () => void;
};

type NativeKeyboardView = React.ComponentType<
  NativeEmojiKeyboardProps & React.RefAttributes<EmojiKeyboardHandle>
>;

function hasKeyboardMethods(view: NativeKeyboardView | null): boolean {
  const prototype = view?.prototype as Partial<EmojiKeyboardHandle> | undefined;
  return (
    typeof prototype?.focus === "function" &&
    typeof prototype?.blur === "function" &&
    typeof prototype?.clear === "function"
  );
}

const NativeEmojiKeyboardView: NativeKeyboardView | null = (() => {
  if (
    Platform.OS !== "ios" ||
    requireOptionalNativeModule("EmojiKeyboard") == null
  ) {
    return null;
  }
  const view = requireNativeViewManager<NativeEmojiKeyboardProps>(
    "EmojiKeyboard",
  ) as NativeKeyboardView;
  return hasKeyboardMethods(view) ? view : null;
})();

function changeText(event: NativeChangeEvent | string): string {
  if (typeof event === "string") {
    return event;
  }
  return event.nativeEvent?.text ?? event.text ?? "";
}

function isPromise(value: unknown): value is Promise<unknown> {
  return (
    typeof value === "object" &&
    value != null &&
    typeof (value as Promise<unknown>).catch === "function"
  );
}

const sharedInputProps: Pick<
  TextInputProps,
  | "autoCapitalize"
  | "autoComplete"
  | "autoCorrect"
  | "blurOnSubmit"
  | "caretHidden"
  | "importantForAccessibility"
  | "returnKeyType"
  | "spellCheck"
  | "value"
> = {
  autoCapitalize: "none",
  autoComplete: "off",
  autoCorrect: false,
  blurOnSubmit: true,
  caretHidden: true,
  importantForAccessibility: "no-hide-descendants",
  returnKeyType: "done",
  spellCheck: false,
  value: "",
};

export const EmojiKeyboardView = React.forwardRef<
  EmojiKeyboardHandle,
  EmojiKeyboardProps
>(function EmojiKeyboardView(props, ref) {
  const { onChangeText, onFocus, onBlur, onError, ...rest } = props;
  const fieldRef = useRef<EmojiKeyboardHandle>(null);
  const useNativeField = NativeEmojiKeyboardView != null;

  useImperativeHandle(
    ref,
    () => ({
      focus: () => callField(fieldRef.current, "focus", onError),
      blur: () => callField(fieldRef.current, "blur", onError),
      clear: () => callField(fieldRef.current, "clear", onError),
    }),
    [onError],
  );

  if (!useNativeField || NativeEmojiKeyboardView == null) {
    return (
      <TextInput
        ref={fieldRef as React.Ref<React.ComponentRef<typeof TextInput>>}
        {...sharedInputProps}
        {...rest}
        accessibilityElementsHidden
        keyboardType="default"
        onBlur={onBlur}
        onChangeText={onChangeText}
        onFocus={onFocus}
      />
    );
  }

  return (
    <NativeEmojiKeyboardView
      ref={fieldRef}
      {...rest}
      onEmojiBlur={onBlur}
      onEmojiChange={(event: NativeChangeEvent) => {
        onChangeText?.(changeText(event));
      }}
      onEmojiFocus={onFocus}
    />
  );
});

function callField(
  field: EmojiKeyboardHandle | null,
  method: keyof EmojiKeyboardHandle,
  onError?: (error: unknown) => void,
) {
  try {
    const action = field?.[method];
    if (typeof action !== "function") {
      onError?.(new Error(`Emoji keyboard cannot ${method}`));
      return;
    }
    const result = action.call(field);
    // A rejected native call must not become an unhandled JavaScript rejection.
    if (isPromise(result)) {
      result.catch((error) => {
        onError?.(error);
      });
    }
  } catch (error) {
    onError?.(error);
  }
}
