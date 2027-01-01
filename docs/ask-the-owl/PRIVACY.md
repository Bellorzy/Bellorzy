# Privacy

- Questions are read on the visitor's device. Asking one makes no network request. This was checked in the browser.
- The browser keeps the learned model in IndexedDB (`bellorzy-owl`). It never keeps questions. Closing the page forgets them.
- A question reaches us only when someone presses "Send it". The page shows the exact words first. Only those words are sent, to `/api/owl`, which limits how often it can be used.
- There are no analytics on the questions. "Yes, this helped" is not sent anywhere.
- The owl does not learn from visitors. An admin reads a question and decides what to teach.
- Typed text is shown as text. It is never run, and never treated as HTML.
- Private details (phones, pay, home addresses) get "That information isn't publicly available." Those facts are not in the code at all.
