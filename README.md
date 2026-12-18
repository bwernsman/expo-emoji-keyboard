# @bwernsman/expo-emoji-keyboard

An Expo module that opens a text field on the iOS emoji keyboard. Android and web render a normal text input, because only iOS can prefer the emoji input mode.

iOS treats that preference as a hint. If the emoji keyboard is unavailable, the standard keyboard is the fallback, and the user can switch to letters with the ABC key. The field does not decide whether the text is a single emoji. The app should validate the string it receives.

## Install

```sh
npx expo install @bwernsman/expo-emoji-keyboard
```

This module includes native code. Create a new development build after installing it. A JavaScript-only change in a later release reloads in an existing build.

Reading the active keyboard list is a required-reason API. Add this entry to the app privacy manifest:

| Key | Value |
| --- | --- |
| `NSPrivacyAccessedAPIType` | `NSPrivacyAccessedAPICategoryActiveKeyboards` |
| `NSPrivacyAccessedAPITypeReasons` | `3C5A.1` |

## Usage

```tsx
import { EmojiKeyboardView, type EmojiKeyboardHandle } from '@bwernsman/expo-emoji-keyboard';
import { useRef } from 'react';
import { Pressable } from 'react-native';

export function IconRow() {
    const fieldRef = useRef<EmojiKeyboardHandle>(null);

    return (
        <Pressable onPress={() => fieldRef.current?.focus()}>
            <EmojiKeyboardView
                ref={fieldRef}
                keyboardAppearance="light"
                onChangeText={(text) => {
                    // Keep the text when it is the icon you want, then clear the field.
                }}
                onError={(error) => {
                    console.warn('Emoji keyboard', error);
                }}
                pointerEvents="none"
            />
        </Pressable>
    );
}
```

`ref` exposes `focus()`, `blur()`, and `clear()`. If the installed native module does not provide those methods, the component renders a `TextInput` instead of throwing.

`onError` is called when a keyboard call throws or the native promise rejects. A rejection is caught so it does not become an unhandled JavaScript rejection.

`onChangeText` receives the field text. On iOS the native event name is `onEmojiChange`, so it does not collide with React Native's focus and blur events.
