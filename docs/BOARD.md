# Task 10 — real GitHub evidence
The local implementation and Git history are included. Complete the account-specific submission steps yourself. A simulated image would not satisfy the manual's real GitHub Projects/Trello screenshot requirement.

1. Sign in on github.com and create a new **empty** repository named after your roll number (e.g. your actual roll number followed by `-cs301-final`). Do not initialize it with a README.
2. Open PowerShell in the extracted root and run `git log --oneline` to see the existing per-task history.
3. Copy your new repository's HTTPS URL from GitHub. Run:
   ```powershell
   git remote add origin YOUR-REPOSITORY-HTTPS-URL
   git push -u origin main
   ```
   Replace YOUR-REPOSITORY-HTTPS-URL with your own copied URL. Git may ask you to sign in.
4. Create a GitHub Projects Board (or Trello board) containing these 10 cards:
   - Task 1 — HTML5, CSS and Bootstrap
   - Task 2 — JavaScript, ES6 and Async
   - Task 3 — DOM, Events and Validation
   - Task 4 — TaskService and Tests
   - Task 5 — Middleware, Pipes and Guards
   - Task 6 — Repository and Registration
   - Task 7 — React Components and Props
   - Task 8 — Hooks and Context
   - Task 9 — Redux and Router
   - Task 10 — Git, Agile and CI
5. Move the cards into Done once you verify each task. Capture the actual board showing all ten titles and save that screenshot to the project's `docs/board.png`.
6. Commit and push the actual screenshot:
   ```powershell
   git add docs/board.png
   git commit -m "Task 10: Add completed project board screenshot"
   git push
   ```
7. Open your repository's Actions tab. Wait for TaskBoard CI to pass (green tick). Capture the genuine result and commit history for the report. Submit the GitHub repository link and final ZIP as required by the manual.
