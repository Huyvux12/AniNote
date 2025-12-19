# AniNote - Anime & Manga Tracker

A beautiful web app to track your anime and manga watching/reading progress with GitHub Gist sync.

![AniNote Screenshot](https://via.placeholder.com/800x400?text=AniNote+Preview)

## ✨ Features

- 📺 **Track Anime & Manga** - Keep records of what you're watching/reading
- ⭐ **Rating System** - Rate your entries from 1-10
- 📝 **Notes & Reviews** - Add personal notes for each entry
- 📊 **Progress Tracking** - Track episodes watched or chapters read
- 🔍 **Search & Filter** - Find entries by title, type, or status
- ☁️ **GitHub Gist Sync** - Sync your data across devices using GitHub Gist
- 💾 **Offline Support** - Works offline with local storage cache
- 📱 **Responsive Design** - Beautiful on desktop and mobile

## 🚀 Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### GitHub Gist Setup

1. Go to [GitHub Settings > Tokens](https://github.com/settings/tokens/new?scopes=gist&description=AniNote)
2. Create a new token with **gist** scope only
3. Copy the token
4. Open AniNote Settings (⚙️ icon)
5. Paste your token and save

Your data will now sync automatically to a private GitHub Gist!

## 🌐 Deploy to GitHub Pages

1. Fork this repository
2. Enable GitHub Pages in Settings > Pages
3. Select "GitHub Actions" as the source
4. Push to `main` branch - it will auto-deploy!

Your app will be available at: `https://[your-username].github.io/AniNote/`

## 🛠️ Tech Stack

- **React 18** - UI Framework
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **GitHub Gist API** - Data Sync

## 📁 Project Structure

```
src/
├── components/
│   ├── Header.tsx          # Navigation header
│   ├── AnimeCard.tsx       # Card component for entries
│   ├── AnimeForm.tsx       # Add/Edit form modal
│   ├── StatusFilter.tsx    # Status filter buttons
│   ├── TypeFilter.tsx      # Anime/Manga filter
│   └── SettingsModal.tsx   # Settings configuration
├── services/
│   └── gistService.ts      # GitHub Gist API service
├── types/
│   └── index.ts            # TypeScript interfaces
├── App.tsx                 # Main app component
├── main.tsx                # Entry point
└── index.css               # Global styles
```

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Credits

- [Lucide Icons](https://lucide.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- Inspired by anime tracking apps like MyAnimeList and Anilist
