import ExpoModulesCore

public final class EmojiKeyboardView: ExpoView, UITextFieldDelegate {
    let onEmojiChange = EventDispatcher()
    let onEmojiFocus = EventDispatcher()
    let onEmojiBlur = EventDispatcher()

    private let textField = EmojiTextField()

    public required init(appContext: AppContext? = nil) {
        super.init(appContext: appContext)
        textField.delegate = self
        textField.autocorrectionType = .no
        textField.spellCheckingType = .no
        textField.autocapitalizationType = .none
        textField.keyboardType = .default
        textField.returnKeyType = .done
        textField.tintColor = .clear
        textField.backgroundColor = .clear
        addSubview(textField)
        isAccessibilityElement = false
    }

    public override func layoutSubviews() {
        super.layoutSubviews()
        textField.frame = bounds
    }

    func setKeyboardAppearance(_ appearance: String) {
        switch appearance {
        case "dark":
            textField.keyboardAppearance = .dark
        case "light":
            textField.keyboardAppearance = .light
        default:
            textField.keyboardAppearance = .default
        }
        if textField.isFirstResponder {
            textField.reloadInputViews()
        }
    }

    func focus() {
        textField.becomeFirstResponder()
    }

    func blur() {
        textField.resignFirstResponder()
    }

    func clearText() {
        textField.text = ""
    }

    public func textFieldDidBeginEditing(_ textField: UITextField) {
        onEmojiFocus([:])
    }

    public func textFieldDidEndEditing(_ textField: UITextField) {
        onEmojiBlur([:])
    }

    public func textFieldShouldReturn(_ textField: UITextField) -> Bool {
        textField.resignFirstResponder()
        return true
    }

    public func textField(
        _ textField: UITextField,
        shouldChangeCharactersIn range: NSRange,
        replacementString string: String
    ) -> Bool {
        let current = textField.text ?? ""
        let next: String
        if let textRange = Range(range, in: current) {
            next = current.replacingCharacters(in: textRange, with: string)
        } else {
            next = string
        }
        onEmojiChange(["text": next])
        return true
    }
}

public final class EmojiKeyboardModule: Module {
    public func definition() -> ModuleDefinition {
        Name("EmojiKeyboard")

        View(EmojiKeyboardView.self) {
            Events("onEmojiChange", "onEmojiFocus", "onEmojiBlur")

            Prop("keyboardAppearance") { (view: EmojiKeyboardView, appearance: String) in
                view.setKeyboardAppearance(appearance)
            }

            AsyncFunction("focus") { (view: EmojiKeyboardView) in
                view.focus()
            }
            .runOnQueue(.main)

            AsyncFunction("blur") { (view: EmojiKeyboardView) in
                view.blur()
            }
            .runOnQueue(.main)

            AsyncFunction("clear") { (view: EmojiKeyboardView) in
                view.clearText()
            }
            .runOnQueue(.main)
        }
    }
}
