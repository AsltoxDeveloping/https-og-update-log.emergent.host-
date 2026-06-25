import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BlogPostPage from "./pages/BlogPostPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminBlogEditorPage from "./pages/AdminBlogEditorPage";
import AdminImportPage from "./pages/AdminImportPage";
import AdminCountdownPage from "./pages/AdminCountdownPage";
import SettingsPage from "./pages/SettingsPage";
import PreviousUpdatesPage from "./pages/PreviousUpdatesPage";
import { ThemeProvider } from "./contexts/ThemeContext";

function App() {
  return (
    <div className="App">
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/post/:slug" element={<BlogPostPage />} />
            <Route path="/previous" element={<PreviousUpdatesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/new" element={<AdminBlogEditorPage mode="new" />} />
            <Route path="/admin/edit/:id" element={<AdminBlogEditorPage mode="edit" />} />
            <Route path="/admin/import" element={<AdminImportPage />} />
            <Route path="/admin/countdown" element={<AdminCountdownPage />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </div>
  );
}

export default App;
