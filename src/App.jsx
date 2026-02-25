import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Layout/Navbar';
import CurrentWeatherPage from './pages/CurrentWeatherPage';
import ForecastPage from './pages/ForecastPage';
import HistoricalPage from './pages/HistoricalPage';
import MarinePage from './pages/MarinePage';
import LocationPage from './pages/LocationPage';

function App() {
  return (
    <BrowserRouter>
      <div className="app-background" />
      <div className="app-layout">
        <Navbar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<CurrentWeatherPage />} />
            <Route path="/forecast" element={<ForecastPage />} />
            <Route path="/historical" element={<HistoricalPage />} />
            <Route path="/marine" element={<MarinePage />} />
            <Route path="/location" element={<LocationPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
