import React, { useState, useCallback } from 'react';
import './App.css';
import Header from './components/common/Header';
import TabNav from './components/common/TabNav';
import CameraCapture from './components/Camera/CameraCapture';
import LoadingSpinner from './components/common/LoadingSpinner';
import VerdictScreen from './components/Result/VerdictScreen';
import HistoryFeed from './components/Dashboard/HistoryFeed';
import StatsPanel from './components/Dashboard/StatsPanel';
import { classifyImage } from './services/api';

function App() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [activeTab, setActiveTab] = useState('classify');
  const [capturedBase64, setCapturedBase64] = useState(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const doClassify = useCallback(async (base64) => {
    setIsClassifying(true);
    setError(null);
    try {
      const res = await classifyImage(base64, sessionId);
      setResult(res);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Classification failed');
    } finally {
      setIsClassifying(false);
    }
  }, [sessionId]);

  const handleCapture = useCallback((base64, dataUrl) => {
    setCapturedBase64(base64);
    setCapturedDataUrl(dataUrl);
    setResult(null);
    setError(null);
    doClassify(base64);
  }, [doClassify]);

  const handleReset = useCallback(() => {
    setCapturedBase64(null);
    setCapturedDataUrl(null);
    setResult(null);
    setError(null);
  }, []);

  // Loading overlay
  if (isClassifying && capturedDataUrl) {
    return <LoadingSpinner backgroundImage={capturedDataUrl} />;
  }

  // Verdict overlay
  if (result && capturedDataUrl) {
    return (
      <VerdictScreen
        result={result}
        backgroundImage={capturedDataUrl}
        onDismiss={handleReset}
      />
    );
  }

  // Error overlay
  if (error && capturedDataUrl) {
    return (
      <div className="fixed inset-0 bg-black">
        <img src={capturedDataUrl} alt="" className="w-full h-full object-cover opacity-50" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
          <p className="text-white text-xl font-bold mb-4 text-center">{error}</p>
          <button
            onClick={handleReset}
            className="bg-white/20 backdrop-blur-sm text-white font-bold py-3 px-8 rounded-full text-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Main app with tabs
  return (
    <div className="fixed inset-0 flex flex-col bg-[#111]">
      <Header />
      <main className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'classify' && <CameraCapture onCapture={handleCapture} />}
        {activeTab === 'history' && <HistoryFeed sessionId={sessionId} refreshKey={refreshKey} />}
        {activeTab === 'stats' && <StatsPanel sessionId={sessionId} refreshKey={refreshKey} />}
      </main>
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;
