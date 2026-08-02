import { useState, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import HomePage from './components/HomePage';
import VideoChat from './components/VideoChat';

function App() {
  const [inChat, setInChat] = useState(false);

  const handleStartChat = useCallback(() => {
    setInChat(true);
  }, []);

  const handleLeaveChat = useCallback(() => {
    setInChat(false);
  }, []);

  return (
    <div className="min-h-screen bg-surface-950 font-sans">
      {inChat ? (
        <VideoChat onLeave={handleLeaveChat} />
      ) : (
        <HomePage onStartChat={handleStartChat} />
      )}
      <Analytics />
    </div>
  );
}

export default App;
