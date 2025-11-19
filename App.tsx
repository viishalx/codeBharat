import React, { useState, useEffect, useMemo } from 'react';
import { Opportunity, OpportunityType, FilterState } from './types';
import { DEFAULT_CENTER, MOCK_OPPORTUNITIES } from './constants';
import { parseWhatsAppChat } from './services/geminiService';
import Map from './components/Map';
import Sidebar from './components/Sidebar';
import UploadModal from './components/UploadModal';

const App: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(MOCK_OPPORTUNITIES);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userLocation, setUserLocation] = useState(DEFAULT_CENTER);
  
  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    showJobs: true,
    showServices: true,
    minTrustScore: 0,
  });

  // Initial Geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Geolocation denied or failed", error);
          // Keep default center
        }
      );
    }
  }, []);

  // Handle Filter Logic
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter(opp => {
      if (opp.trustScore < filters.minTrustScore) return false;
      if (!filters.showJobs && opp.type === OpportunityType.JOB) return false;
      if (!filters.showServices && opp.type === OpportunityType.SERVICE) return false;
      return true;
    });
  }, [opportunities, filters]);

  // Handle File Upload & Processing
  const handleUpload = async (text: string) => {
    setIsProcessing(true);
    try {
      // Parse text using Gemini (or fallback)
      // Pass current map center to simulate local results
      const newOpps = await parseWhatsAppChat(text, userLocation.lat, userLocation.lng);
      setOpportunities(prev => [...newOpps, ...prev]); // Prepend new results
      setIsUploadModalOpen(false);
      
      // Auto-select first new item if available
      if (newOpps.length > 0) {
        setSelectedOpp(newOpps[0]);
      }
    } catch (err) {
      console.error("Failed to process file", err);
      alert("Failed to process file. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-900">
      
      {/* Sidebar / Drawer */}
      <div className={`fixed md:relative z-20 h-full w-full md:w-auto transition-transform duration-300 ${selectedOpp ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <Sidebar 
          opportunities={filteredOpportunities} 
          selectedOpp={selectedOpp}
          onSelect={setSelectedOpp}
          onCloseSelection={() => setSelectedOpp(null)}
        />
      </div>

      {/* Main Content Area (Map + Overlays) */}
      <div className="flex-1 relative">
        
        {/* Header Overlay */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4 pointer-events-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="bg-gray-900/90 backdrop-blur shadow-lg p-3 rounded-lg pointer-events-auto border border-gray-700">
              <h1 className="text-xl font-black tracking-tighter text-white flex items-center gap-2">
                <span className="text-blue-500 text-2xl"><i className="fas fa-project-diagram"></i></span>
                ASPASS CONNECT
              </h1>
              <p className="text-xs text-gray-400">Real-time opportunity radar</p>
            </div>

            <div className="flex gap-2 pointer-events-auto">
              <button 
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-lg font-bold shadow-lg transition-all hover:scale-105 flex items-center gap-2"
              >
                <i className="fas fa-upload"></i> 
                <span className="hidden md:inline">Add Chat Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar Overlay (Bottom Mobile / Top Right Desktop) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-4 md:top-20 md:bottom-auto z-10 pointer-events-auto">
           <div className="bg-gray-800/90 backdrop-blur p-2 rounded-full border border-gray-600 shadow-2xl flex items-center gap-1">
             <button 
                onClick={() => setFilters(prev => ({...prev, showJobs: !prev.showJobs}))}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${filters.showJobs ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               Jobs
             </button>
             <button 
                onClick={() => setFilters(prev => ({...prev, showServices: !prev.showServices}))}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${filters.showServices ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               Services
             </button>
             <div className="w-px h-6 bg-gray-600 mx-1"></div>
             <button 
                onClick={() => setFilters(prev => ({...prev, minTrustScore: prev.minTrustScore === 0 ? 3 : 0}))}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${filters.minTrustScore > 0 ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-400'}`}
                title="Toggle Verified Only"
             >
               <i className="fas fa-shield-alt"></i>
             </button>
           </div>
        </div>

        {/* Map */}
        <Map 
          opportunities={filteredOpportunities} 
          center={userLocation} 
          onMarkerClick={setSelectedOpp}
        />

      </div>

      <UploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        onUpload={handleUpload}
        isProcessing={isProcessing}
      />
    </div>
  );
};

export default App;
