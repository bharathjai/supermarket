import { useCallback, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Scene from './components/Scene.jsx'

const BEVERAGES_TARGET = 'Target_Beverages'

export default function App() {
  const [navigation, setNavigation] = useState(null)

  const handleBeveragesClick = useCallback(() => {
    // A new request id lets the user replay the animation by clicking again.
    setNavigation({
      targetName: BEVERAGES_TARGET,
      requestId: Date.now(),
    })
  }, [])

  return (
    <main className="app-shell">
      <Sidebar
        isBeveragesActive={navigation?.targetName === BEVERAGES_TARGET}
        onBeveragesClick={handleBeveragesClick}
      />
      <Scene navigation={navigation} />
    </main>
  )
}
