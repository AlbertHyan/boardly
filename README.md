# Boardly

Boardly is a lightweight, minimalist client-side workspace for organizing projects with customizable boards, task lists, and Markdown notes.

![Boardly Screenshot](./public/boardly-screenshot.png)

## Application Overview
Boardly brings simple project organization and note-taking together in one place. You can create boards for different projects, organize them with task lists and Markdown notes, and work directly in your browser without creating an account.

- Change the color and title of boards
- Reorder boards using drag and drop
- Search boards by title
- Create task lists and manage task cards inside each board
- Write and preview Markdown notes right inside your workspace

The boards and tasks use distinct color tones to enhance usability and keep your workspace organized.

## Features
- **Customizable Boards**: Create, delete, rename, search, change colors, and reorder boards with drag and drop.
- **Task Lists**: Create task lists, add/edit/delete task cards, assign colors and creation dates, and reorder tasks with move-up and move-down controls.
- **Markdown Notes**: Create and edit notes inside a board with GitHub Flavored Markdown support, **Edit / Preview / Split** modes, a fullscreen editor, and live word/character/size counters.
- **Recent Cards**: View up to 10 of the newest task cards across all boards in a collapsible grid or list view.
- **Reset Function**: Easily reset the workspace to its default sample data with a confirmation step.

## Data Storage
Boardly is a frontend-only application with no backend, remote database, or built-in analytics/telemetry. All processing happens on the client side, and your data stays on your device for privacy and control:
- **Local Storage**: Basic workspace data (such as boards and tasks) is saved automatically in your browser's `localStorage` and restored when you return in the same browser.
- **Local Folder (for Markdown)**: Some features—specifically Markdown notes—cannot be stored in `localStorage`. To create and edit them, you will be prompted to select a local folder on your computer where these files are saved directly.

> **Note:** Because everything stays local and there is no cloud sync, clearing browser data or moving to another device/browser won't automatically transfer your `localStorage` data—keep backups of important Markdown files or workspace data as needed.

## Technologies Used
- **Frontend**: React, TypeScript, Vite, React Router
- **Styling & UI**: Tailwind CSS, custom CSS, Motion, Lucide React
- **Markdown**: React Markdown, `remark-gfm`, `remark-breaks`
- **Code Quality**: TypeScript type checking, Oxlint
- **Storage**: Browser `localStorage` & local file system access

## Future Plans
In the future, I plan to rewrite this application to make it more professional and add more features, such as:
- **Drag and Drop JSON File**: Load saved data from a JSON file.
- **Download JSON File**: Save the current state to a JSON file for offline storage and later viewing in Boardly.

## License
This project is open source and available under the [MIT License](./LICENSE).

## Live Demo
Check out the live demo of Boardly [here](https://boardly.netlify.app).

---

Enjoy using Boardly!
