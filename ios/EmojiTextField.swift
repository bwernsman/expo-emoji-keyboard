import UIKit

// iOS treats the emoji mode as a preference. When it is unavailable the
// standard keyboard remains the fallback, and the user can still switch away.
final class EmojiTextField: UITextField {
    // A nil identifier makes iOS 13 and later ignore the preferred mode.
    override var textInputContextIdentifier: String? {
        "expo-emoji-keyboard"
    }

    override var textInputMode: UITextInputMode? {
        UITextInputMode.activeInputModes.first { $0.primaryLanguage == "emoji" }
            ?? super.textInputMode
    }

    @discardableResult
    override func becomeFirstResponder() -> Bool {
        let didFocus = super.becomeFirstResponder()
        // The last keyboard stays attached until the input views are refreshed.
        reloadInputViews()
        return didFocus
    }
}
