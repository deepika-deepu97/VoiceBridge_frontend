/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { BotCustomizationStudio } from './components/mascot/BotCustomizationStudio';
import { AppStateProvider } from './context/AppStateContext';
import { AccessibilitySettingsPage } from './pages/AccessibilitySettingsPage';
import { ActivityHistoryPage } from './pages/ActivityHistoryPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExtensionPage } from './pages/ExtensionPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
            <Route path="/history" element={<ActivityHistoryPage />} />
            <Route path="/settings/accessibility" element={<AccessibilitySettingsPage />} />
            <Route path="/extension" element={<ExtensionPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <BotCustomizationStudio />
      </BrowserRouter>
    </AppStateProvider>
  );
}
