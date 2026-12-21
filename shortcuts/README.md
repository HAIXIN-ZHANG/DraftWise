# DraftWise for macOS · build guide

**Manual setup and testing required.** This is a recipe for one Shortcut. No Shortcut file is included. It needs a Mac with Apple Intelligence enabled and **Use Model** available for your language and region. It has no dependency on the writing API.

## Choose where text goes

- **On-Device** runs locally. Start here for short selections.
- **Cloud** and **Cloud Pro**, where available, send the request to Apple's Private Cloud Compute. See [Apple Intelligence and privacy](https://support.apple.com/guide/mac-help/mchlfc0d4779/mac).
- **Extension Model** sends content to ChatGPT. Without sign-in, Apple's [extension terms](https://www.apple.com/legal/privacy/data/en/third-party-ai/) restrict storage and model improvement, subject to legal exceptions. With sign-in, your account settings and OpenAI policies apply.

Use only text you can share with the selected provider. Both actions should use an approved model. A review transmits both versions if a remote model is chosen. No action posts a message or replaces the selection. Only an explicit Copy changes the clipboard, which may sync across devices.

## Build one Quick Action

1. In Shortcuts on Mac, create **DraftWise**. Open Details, enable **Use as Quick Action** and **Services Menu**. Set the input to **Text** only. Turn off **Provide Output**. If there is no input, stop. See [running a Shortcut in another app](https://support.apple.com/en-sg/guide/shortcuts-mac/-apd163eb9f95/mac).
2. Add **Set Variable** → `Original` = **Shortcut Input**. Use this named variable throughout. Insert variables using the variable picker, never as typed names. Add **Match Text** with `<<<|>>>` in Original. **If** Matches has any value, **Show Alert** “Selection contains prompt delimiters. Review manually.” then **Stop This Shortcut**. **End If**.
3. Add **Text** containing the [polish block](../prompts/POLISH.md) with the placeholder replaced by Original. Add **Use Model**, choose **On-Device**, insert the Text output as the full prompt, disable **Follow Up** and set output to **Text**. See [Apple's instructions](https://support.apple.com/guide/shortcuts-mac/mchl91750563/mac).
4. **Set Variable** → `Draft` = the model output. **Match Text** with `\S` in Draft. **If** Matches has no value, **Show Alert** “No draft. Original unchanged.” and **Stop This Shortcut**. **End If**. Add **Show Result** with Draft.
5. Add **Choose from Menu** with prompt “Draft · Not checked” and three branches.
   - **Copy** → **Copy to Clipboard** with Draft, then **Stop This Shortcut**.
   - **Keep original** → **Stop This Shortcut** without output.
   - **Check meaning** → follow the steps below inside this branch.
6. In Check meaning, use **Match Text** with `<<<|>>>` in Draft. If matched, **Show Alert** “Not checked” and stop. Otherwise **Show Alert** “Not checked” with message “Continue to compare both versions. If the model stops or fails, this status still applies.” Leave Cancel enabled.
7. Add a new **Text** action. Paste just the fenced block from [CHECK-PROMPT.md](../prompts/CHECK-PROMPT.md), replacing the two placeholders with Original and Draft. Add a **second Use Model** with this new Text, the same provider, Text output and Follow Up off. Do not feed it the menu output or reuse the first response as the entire prompt.
8. **Set Variable** → `Review` = second response. Use **Match Text** with `\S` in Review. If empty, show “Not checked” and stop. Otherwise **Show Result** with Original, Draft and Review on separate labelled lines. Add **Choose from Menu** “Did the review finish? Treat refusals, errors and partial replies as Not checked.” Choose **Not checked** → show “Not checked” and stop, **Copy draft** → copy Draft, or **Keep original** → stop. End both menus and finish with **Stop This Shortcut**.

A model action may terminate Shortcuts before a following action runs. The explicit **Not checked** status precedes the second call for that reason. A system error may replace the dialog. Never infer that review completed just because a draft appeared.

## Test before use

Select fictional text in TextEdit, then use **Services → DraftWise**. Try each branch. Check that Cancel and Keep original leave both selection and clipboard intact. Test offline failure with an approved remote model and fictional data. Confirm the last status remains “Not checked” if no review returns. Verify that a tentative investigation stays tentative and review the source yourself even after a clean response.
