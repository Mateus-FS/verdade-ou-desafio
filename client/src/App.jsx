import { useState } from 'react';
import Home from './components/Home.jsx';
import Room from './components/Room.jsx';

export default function App() {
  const [session, setSession] = useState(null); // { roomId, password, name }
  const [notice, setNotice] = useState('');

  if (session) {
    return (
      <Room
        session={session}
        onLeave={(msg) => { setNotice(msg || ''); setSession(null); }}
      />
    );
  }
  return <Home notice={notice} onEnter={(s) => { setNotice(''); setSession(s); }} />;
}