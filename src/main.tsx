import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-600.css'
import '@fontsource/capriola/latin-400.css'
import '@fontsource/source-code-pro/latin-400.css'
import App from './App'
import './style.css'

// Apply the saved theme before the first paint so a dark/accent choice does not flash.
const root = document.documentElement
root.dataset.theme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
root.dataset.accent = localStorage.getItem('accent') || 'yellow'

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
