# TaskBoard — Full Stack Development Lab Assignment #03
A browser-only student task manager, in two separate parts. No backend server or database is required.

## Requirements
- VS Code
- Node.js 24 LTS (or a Vite-compatible newer Node.js version)
- Git
- A browser such as Chrome or Edge
- VS Code Live Server extension (recommended for Task 1–6)

## 1. Open the project
1. Extract the ZIP to a new directory. Do not overwrite the old starter project.
2. Rename the extracted `rollno-cs301-final` folder, replacing `rollno` with your actual roll number.
3. Open the extracted root folder in VS Code. If Open Folder does not work, open PowerShell inside the folder and run:
   ```powershell
   code --new-window --disable-extensions --user-data-dir "$env:TEMP\TaskBoard-Final" .
   ```
   Install/enable Live Server in your normal VS Code window, or use the terminal alternative below if extensions are disabled.

## 2. Run the standalone web pages (Tasks 1–6)
Right-click `web/index.html` and choose **Open with Live Server**. The URLs usually are:
- Landing: http://localhost:5500/web/index.html
- DOM form: http://localhost:5500/web/add.html
- Service checks: http://localhost:5500/web/service-test.html

If Live Server opens the web folder as the server root, the URLs will omit `/web`. Use the URL shown in the browser.

**Terminal-only alternative:** from the project root run `npx --yes http-server . -p 5500 -c-1` (downloads the lightweight server the first time). Keep that terminal open and use the URLs above. This is a static server only, not a backend. Do not open HTML by double-clicking it: the ES modules and fetch need HTTP.

Open browser DevTools (F12) → Console on the landing page to see the Task 2 ES6 and callback/Promise/async outputs. On Service Tests, the automated checks cover the service, errors, maxTasks, login, storage, password hashes and ownership. To demonstrate persistence, log out, attempt to add a task (Unauthorized), log in with the demo account and add the task. Refresh and observe the saved task. In DevTools → Application → Local Storage inspect `taskboard.tasks` and `taskboard.users`.

## 3. Run the React app (Tasks 7–9)
Open a **new** VS Code terminal in the extracted root:
```powershell
cd client
npm ci
npm run dev
```
Open http://localhost:5173/ in the browser.

Routes:
- `/` — all tasks, search, count, completion and delete
- `/login` — login or create an account
- `/add` — protected Add Task form (redirects to login when logged out)

**Demo login**
- Email: `demo@taskboard.test`
- Password: `Demo123!`

Use “Fill demo credentials” on the login page, or register a new account.

If port 5173 is busy, stop the old starter's running Vite terminal with Ctrl+C before starting this project.
Live Server (5500) and Vite (5173) have separate localStorage origins, so data is separate. That is expected.

## 4. Test / build
In the client directory:
```powershell
npm test -- --silent
npm run lint
npm run build
```
The Jest suite uses in-memory test storage and does not change your browser data. The service test page is another set of tests you can show to the instructor. Expected validation/authentication errors are logged to the console by the middleware.

## 5. Architecture / viva
- `web/tasks.js`: six tasks, Task class, ES6 functions, callback → Promise → async/await.
- `web/app.js`: reads the plain HTML form, validates, creates DOM list nodes, toggles the done class and deletes nodes.
- `taskService.js`: contains validation, errors and a service class. Its constructor takes a storage instance and settings; MemoryStorage and LocalStorageRepo have the same interface. The service never constructs its storage, demonstrating dependency injection. Fetch loads five seed tasks only when storage is empty (public initialization, separate from protected user writes).
- `middleware.js`: wraps all service methods to log arguments/result/errors; parseId converts string identifiers; requireAuth blocks add/update/remove without a valid token.
- `repo.js`: stores JSON arrays in localStorage and assigns numerical IDs. User and Task classes describe one-to-many ownership. tasksOf(userId) filters by owner.
- `auth.js`: creates a demo account with a SHA-256 password hash; registers unique emails, compares hashes on login, and saves a one-hour token. New tasks take their owner from the token, not from user input.
- React `TaskList` calls the service through `useAsync` (useEffect), renders TaskItem props, focuses search with useRef and uses useMemo for search/count. Card and Badge are reusable.
- `AuthContext` and AuthProvider share current session/user with the Navbar and protected route.
- Redux Toolkit's tasksSlice stores the displayed list. The service saves first; Redux updates after the service succeeds. On refresh, the list is loaded from storage again.
- React Router selects `/`, `/login`, or `/add` without a page reload.
- CI workflow installs locked dependencies, runs tests and builds on every push.

**Security note:** this is a lab-only frontend. Browser-local tokens and unsalted SHA-256 passwords are not production authentication; any authenticated demo user may modify tasks as specified in the lab. Do not use a real password.

## 6. GitHub submission (Task 10)
The ZIP includes the actual local Git history for each task, .gitignore, and the GitHub Actions workflow. No remote repository has been published, and no real GitHub/Trello board screenshot or hosted Actions result exists yet. Follow [docs/BOARD.md](docs/BOARD.md) to create the real board, save `docs/board.png`, push the commits and verify the green workflow.

## 7. Screenshot checklist for your report
See [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md).
