import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import TopBar from './components/TopBar'
import LabelWorkspace from './containers/LabelWorkspace'

// Created once, outside the component, so the cache survives re-renders
const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app">
        <TopBar />
        <LabelWorkspace />
      </div>
    </QueryClientProvider>
  )
}

export default App
