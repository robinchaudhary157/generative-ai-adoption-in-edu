# EduSustain AI: Verify New Features, Then Publish to GitHub

The three new features (PDF report, institution comparison with saved snapshots, and pilot tracker) get tested and fixed first.
Then the full, verified project goes to the confirmed GitHub repository, with secrets left out and a clean, human-written README.

## Who it's for

- The project owner, who presents the dashboard in a college viva and manages the repository
- Viva reviewers and future collaborators who read the code on GitHub

## Core features and experience

**Checked before upload**
- **PDF report:** a "Download PDF" button creates a one-to-two-page executive summary for the current role and adoption view. It shows response count, average adoption, threat index, readiness, top concerns and a recommended next step. The file downloads to the user's device and is not stored anywhere.
- **Institution comparison:** compares four institution types (public university, private college, community college, research institute) side by side on responses, adoption and readiness. A comparison can be saved under a name, reopened, and deleted. At least two institutions and a name are required to save.
- **Pilot tracker:** the five responsible-AI pilot stages can be ticked off. Progress is saved and stays the same after a page refresh.
- **Visual check:** some styling on newer parts of the dashboard (section labels, navigation tabs, cards, filter buttons, tracker rows) is not fully applied yet. For example, small section labels show a stray line above the text. This gets fixed so everything matches the emerald and sage design.
- **No regressions:** the existing overview, survey, filters, reset and text summary keep working.

**Published to GitHub**
- Destination: `https://github.com/robinchaudhary157/generative-ai-adoption-in-edu`, branch `main`
- Includes all frontend code, backend code, tests, configuration and project notes
- Leaves out every `.env` file and any secret keys
- Adds a new human-written README covering the research purpose, features, how each metric is calculated in plain language, local setup (with placeholder settings), and how to use each screen

## User flow

1. Each new feature is tested in the browser and through the API. Any problems found are fixed and tested again until everything passes without errors.
2. The finished dashboard is shown in a screenshot for a quick visual check.
3. The README is rewritten for this project.
4. The owner connects their GitHub account through a secure sign-in card. No password or token is requested in chat.
5. The verified project is pushed to `main`. The result is reported back with the commit link and a list of files deliberately left out.

## UI/UX feel

The look stays the same: deep emerald and soft sage, clean white cards, generous spacing and plain-language labels. The new panels match the existing overview cards. The PDF uses the same emerald headings and sage tables, so it looks consistent when printed or shown on screen in a viva.

## Implementation phases

### Phase 1 — Verify and publish (built now, after approval)
- Test the PDF report, institution comparison with snapshots, and pilot tracker; fix anything that fails.
- Fix the missing styling so every panel matches the design.
- Re-test the existing dashboard features to confirm nothing broke.
- Write the new README and push the full verified project, without secrets, to `main`.

### Phase 2 — Repository polish
- A short contribution guide and a changelog of dashboard and survey changes.

### Phase 3 — Viva package
- Screenshots, a short demo script and a tagged release for the version being presented.

## Assumptions

- Upload only happens after every check passes. If something can't be fixed, the upload waits and the problem is reported instead.
- If the repository already has files, the current project versions replace them wherever the two conflict.
- Saved comparisons and pilot progress are shared by everyone who opens the app, because there is no sign-in.
- The "perceived threat index" stays as it is today: the average number of threat types each respondent selected, on a 0–5 scale. The README explains it in plain words.
- The PDF covers the current role and adoption filters. It does not include institution snapshots or pilot progress.
- `.env` files, keys, tokens and private connection strings are never uploaded. The README lists required settings with placeholder values.
- Pushing uses the owner's GitHub account, connected once through the secure sign-in card.
- Only Phase 1 is built after approval.
