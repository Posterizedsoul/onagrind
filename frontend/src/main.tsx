import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import { SettingsProvider } from './contexts/SettingsContext';
import { TimeSyncProvider } from './contexts/TimeSyncContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { TodoProvider } from './contexts/TodoContext';
import { FocusDataProvider } from './contexts/FocusDataContext';
import { PomodoroProvider } from './contexts/PomodoroContext';
import { DonationProvider } from './contexts/DonationContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <SettingsProvider>
          <TimeSyncProvider>
            <TodoProvider>
              <FocusDataProvider>
                <PomodoroProvider>
                  <DonationProvider>
                    <Routes>
                      <Route path="/" element={<App />} />
                    </Routes>
                  </DonationProvider>
                </PomodoroProvider>
              </FocusDataProvider>
            </TodoProvider>
          </TimeSyncProvider>
        </SettingsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);

