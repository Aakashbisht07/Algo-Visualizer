import { useEffect } from 'react';
import { AlgoVizContainer } from '@/components/algo-viz-container';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <>
      <div className="min-h-screen w-screen bg-background">
        <AlgoVizContainer />
      </div>
      <Toaster />
    </>
  );
}

export default App;

