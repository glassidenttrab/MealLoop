import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Auth from './components/Auth'
import Paywall from './components/Paywall'
import Home from './components/Home'
import Camera from './components/Camera'
import Recommendations from './components/Recommendations'
import Profile from './components/Profile'
import Stats from './components/Stats'
import Notifications from './components/Notifications'
import ProfileDetails from './components/ProfileDetails'
import SecurityAudit from './components/SecurityAudit'
import PrivacyPolicy from './components/PrivacyPolicy'
import MetabolicStats from './components/MetabolicStats'
import DietaryPreferences from './components/DietaryPreferences'
import VisionData from './components/VisionData'
import AINotifications from './components/AINotifications'
import BottomNav from './components/BottomNav'
import { LanguageProvider } from './contexts/LanguageContext'

function AppContent() {
  const [screen, setScreen] = useState('Auth')
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode))
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode)

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  }

  const renderScreen = () => {
    switch (screen) {
      case 'Auth': return <Auth setScreen={setScreen} />
      case 'Paywall': return <Paywall setScreen={setScreen} />
      case 'Home': return <Home setScreen={setScreen} />
      case 'Camera': return <Camera setScreen={setScreen} />
      case 'Recommendations': return <Recommendations setScreen={setScreen} />
      case 'Profile': return <Profile setScreen={setScreen} toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} />
      case 'Stats': return <Stats setScreen={setScreen} />
      case 'Notifications': return <Notifications setScreen={setScreen} />
      case 'ProfileDetails': return <ProfileDetails setScreen={setScreen} />
      case 'SecurityAudit': return <SecurityAudit setScreen={setScreen} />
      case 'PrivacyPolicy': return <PrivacyPolicy setScreen={setScreen} />
      case 'MetabolicStats': return <MetabolicStats setScreen={setScreen} />
      case 'DietaryPreferences': return <DietaryPreferences setScreen={setScreen} />
      case 'VisionData': return <VisionData setScreen={setScreen} />
      case 'AINotifications': return <AINotifications setScreen={setScreen} />
      default: return <Home setScreen={setScreen} />
    }
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 transition-colors duration-300 min-h-screen">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial="initial"
          animate="animate"
          exit="exit"
          variants={pageVariants}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      {['Home', 'Stats', 'Recommend', 'Profile'].includes(screen) && (
        <BottomNav activeTab={screen} setScreen={setScreen} />
      )}
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  )
}
