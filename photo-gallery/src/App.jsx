import React from "react";
import AuthProvider, { useAuth } from "./auth/AuthProvider";
import LoginForm from "./components/LoginForm";
import Gallery from "./components/Gallery";

function InnerApp() {
  const { user, signOut } = useAuth();
  if (!user) return <LoginForm />;
  return (
    <div className="app">
      <header className="header">
        <div className="container header-row">
          <h1 className="title">Photo Gallery</h1>
          <div className="header-actions">
            <span className="hello">Hi, {user.username}</span>
            <button className="btn" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>
      <Gallery />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <InnerApp />
    </AuthProvider>
  );
}
