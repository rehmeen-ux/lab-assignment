# Screenshot checklist for the Word report

| Task | Screenshots and evidence |
|---|---|
| 1 | Landing page at desktop width; stack the three cards at phone width in DevTools responsive mode; hover an image/card. |
| 2 | DevTools Console on the landing page showing priority counts, pending titles, class/spread/rest, callback, Promise, and async/await outputs. |
| 3 | Type a two-letter title, submit, and capture the red error/counter; enter a valid task, then click to mark it done and capture the line-through. Demonstrate Delete. |
| 4 | Service-test.html with all PASS lines, including missing ID, validation, maxTasks and seed tests. |
| 5 | In the service demo, log out and add a valid title to produce Unauthorized, then log in and add successfully. Capture the console middleware logs. |
| 6 | Add a task and refresh with the task still present. DevTools → Application → Local Storage: both taskboard.tasks and taskboard.users; expand users to show passwordHash (never a real password) and tasks to show userId. |
| 7 | React dashboard with the five seed tasks, colored badges and reusable cards. |
| 8 | Search a partial task title and show the filtered task list, completed count, and focused search field. Capture Navbar before and after signing in. |
| 9 | Login form, /add redirect when logged out, Add Task form with short-title error, and new task on dashboard after adding. |
| 10 | Actual GitHub commit history, GitHub Projects/Trello board with all ten cards Done, and green GitHub Actions run after pushing. |
| Bonus | Terminal showing Jest test results. |
