import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import Profile from "../components/Profile";
import { sendNotification, playNotificationSound, requestNotificationPermission } from "../services/notifications";
import "../styles/whatsapp.css";

export default function Home({ user, onLogout }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserName, setSelectedUserName] = useState("");
  const [currentPage, setCurrentPage] = useState("chat");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Request notification permission on load
    const initNotifications = async () => {
      const granted = await requestNotificationPermission();
      setNotificationsEnabled(granted);
    };
    initNotifications();
  }, []);

  const handleSelectUser = (phone, name) => {
    setSelectedUser(phone);
    setSelectedUserName(name);
    setCurrentPage("chat");
  };

  const handleNotification = (message) => {
    if (notificationsEnabled) {
      sendNotification("ChatPulse", { body: message });
      playNotificationSound();
    }
  };

  if (currentPage === "profile") {
    return <Profile user={user} onBack={() => setCurrentPage("chat")} />;
  }

  return (
    <div className="app">
      <Sidebar 
        user={user} 
        onSelectUser={handleSelectUser}
        onProfileClick={() => setCurrentPage("profile")}
        onLogout={onLogout}
      />
      <ChatWindow 
        user={user} 
        selectedUser={selectedUser} 
        selectedUserName={selectedUserName}
        onNotification={handleNotification}
      />
    </div>
  );
}
