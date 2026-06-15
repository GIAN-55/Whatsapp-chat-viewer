# WhatsApp Viewer

A modern React-based application for viewing and managing WhatsApp chat data. Features include chat browsing, message search, file management, sticker support, and customizable themes.

## Features

- **Chat Management**: Browse and manage multiple conversations
- **Message Search**: Search messages by text with highlighting
- **File Management**: View and export attachments (images, videos, audio, documents, stickers, GIFs)
- **Sticker Support**: Distinguish between static/dynamic stickers and GIFs
- **Customizable Themes**: Light/dark mode with customizable chat background and app theme colors
- **Selection Tools**: Select and export multiple messages or files
- **Date Filtering**: Filter messages by specific dates

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd whatsapp-viewer
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
Copy `.env.copy` to `.env` and configure as needed:
```bash
cp .env.copy .env
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

## Environment Variables

- `VITE_USE_MOCK_DATA`: Set to `true` to use mock data for testing, `false` to disable

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Zustand** - State management
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## License

MIT
