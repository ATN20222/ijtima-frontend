import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import AuthPage from './Pages/Authntication/AuthPage';
import { useState } from 'react';
import Sidebar from './Layout/Sidebar';
import TobBar from './Layout/TopBar';
import Home from './Pages/Home/Home';
import LiveStream from './Pages/Meeting/LiveStream';
import MeetingRoom from './Pages/Meeting/MeetingRoom';
import Room from './Pages/Meeting/Room';
import MultiRoom from './Pages/Meeting/MultiRoom';
import MeetingList from './Pages/Meeting/MeetingList';

function App() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('isAuthenticated') === '1'
  );

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('isAuthenticated');
    window.location.reload();
  };

  return (
    <Router>
      <div className="d-flex">
        {isAuthenticated && (
          <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} onLogout={handleLogout} />
        )}
        <div className={`${!isAuthenticated ? 'w-100' : `content-area p-3 ${!isCollapsed ? 'expanded' : ''}`}`}>
          {isAuthenticated && <TobBar onLogout={handleLogout} OpenSideBar={() => setIsCollapsed(!isCollapsed)} />}
          <Routes>
            <Route path="/login" element={<AuthPage setIsAuthenticated={setIsAuthenticated} />} />
            <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
            <Route path="/home" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
            <Route path="/LiveStream" element={isAuthenticated ? <LiveStream /> : <Navigate to="/login" />} />
            <Route path="/MeetingRoom" element={isAuthenticated ? <MeetingRoom /> : <Navigate to="/login" />} />
            <Route path="/Meeting/:meetingId" element={isAuthenticated ? <Room /> : <Navigate to="/login" />} />
            <Route path="/MultiMeeting/:meetingId" element={isAuthenticated ? <MultiRoom /> : <Navigate to="/login" />} />
            <Route path="/MeetingList" element={isAuthenticated ? <MeetingList /> : <Navigate to="/login" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
