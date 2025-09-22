# Micro Dashboard

A single-page interactive micro-dashboard built with React and Tailwind CSS that displays analytics from event data and includes LLM prompt integration.

## Features

- 📊 Real-time analytics from JSON event data
- 📈 Interactive charts using Recharts
- 🤖 LLM prompt interface for data analysis
- 🎨 Modern UI with Tailwind CSS
- 📱 Responsive design

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5173`

## Project Structure

```
src/
├── App.jsx              # Main dashboard component
├── main.jsx             # React entry point
├── index.css            # Tailwind CSS imports
└── data/
    └── events.json      # Sample event dataset
```

## Customizing the Data

Replace the sample data in `src/data/events.json` with your own event data. The dashboard will automatically analyze:

- Event types and counts
- Hourly distribution
- User activity patterns
- Status codes and response times

## Building for Production

```bash
npm run build
```

## Technologies Used

- React 18
- Tailwind CSS
- Recharts for data visualization
- Vite for build tooling"# temp_analytics" 
