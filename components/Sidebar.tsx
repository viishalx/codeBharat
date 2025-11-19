import React from 'react';
import { Opportunity, OpportunityType } from '../types';

interface SidebarProps {
  opportunities: Opportunity[];
  selectedOpp: Opportunity | null;
  onSelect: (opp: Opportunity) => void;
  onCloseSelection: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ opportunities, selectedOpp, onSelect, onCloseSelection }) => {
  
  // Render Detail View
  if (selectedOpp) {
    return (
      <div className="h-full w-full md:w-96 bg-gray-800 border-r border-gray-700 flex flex-col overflow-hidden absolute z-20 md:relative shadow-xl">
        <div className="p-4 border-b border-gray-700 flex items-center gap-3">
          <button onClick={onCloseSelection} className="text-gray-400 hover:text-white">
            <i className="fas fa-arrow-left"></i>
          </button>
          <h2 className="font-bold text-lg text-white">Details</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex justify-between items-start mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              selectedOpp.type === OpportunityType.JOB ? 'bg-blue-900 text-blue-200 border border-blue-700' : 'bg-green-900 text-green-200 border border-green-700'
            }`}>
              {selectedOpp.type}
            </span>
            <div className="flex items-center text-yellow-400">
               <span className="font-bold text-xl mr-1">{selectedOpp.trustScore}</span>
               <i className="fas fa-star"></i>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-4 leading-tight">{selectedOpp.title}</h1>
          
          <div className="space-y-4 text-gray-300">
            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
              <p className="text-sm leading-relaxed">{selectedOpp.description}</p>
            </div>

            {selectedOpp.salary && (
              <div className="flex items-center gap-3 text-green-400">
                <i className="fas fa-money-bill-wave w-5 text-center"></i>
                <span className="font-semibold">{selectedOpp.salary}</span>
              </div>
            )}

            {selectedOpp.location.address && (
              <div className="flex items-center gap-3 text-blue-400">
                <i className="fas fa-map-marker-alt w-5 text-center"></i>
                <span>{selectedOpp.location.address}</span>
              </div>
            )}

            <div className="flex items-center gap-3 text-gray-400 text-sm">
              <i className="fas fa-clock w-5 text-center"></i>
              <span>Posted {new Date(selectedOpp.timestamp).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-700">
            <h3 className="text-white font-bold mb-3">Contact Information</h3>
            {selectedOpp.phone ? (
               <a href={`tel:${selectedOpp.phone}`} className="block w-full py-3 bg-green-600 hover:bg-green-500 text-white text-center rounded-lg font-bold transition-colors">
                 <i className="fab fa-whatsapp mr-2"></i> Contact via Phone
               </a>
            ) : (
              <div className="text-center p-3 bg-red-900/30 border border-red-900 text-red-400 rounded-lg text-sm">
                <i className="fas fa-lock mr-2"></i> No contact number detected
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render List View
  return (
    <div className="h-full w-full md:w-96 bg-gray-900 border-r border-gray-800 flex flex-col z-10">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">Nearby Opportunities</h2>
        <p className="text-white font-bold">{opportunities.length} results found</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {opportunities.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-64 text-gray-500 p-6 text-center">
             <i className="fas fa-search mb-3 text-2xl"></i>
             <p>No opportunities found nearby. Try adjusting filters or upload a chat.</p>
           </div>
        ) : (
          opportunities.map(opp => (
            <div 
              key={opp.id} 
              onClick={() => onSelect(opp)}
              className="p-4 border-b border-gray-800 hover:bg-gray-800 cursor-pointer transition-colors group"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-200 group-hover:text-blue-400 transition-colors line-clamp-1">{opp.title}</h3>
                <div className="flex items-center text-xs bg-gray-800 px-2 py-1 rounded border border-gray-700">
                  <i className="fas fa-star text-yellow-500 mr-1"></i>
                  <span>{opp.trustScore}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 line-clamp-2 mb-3">{opp.description}</p>
              <div className="flex items-center justify-between">
                 <span className={`text-xs px-2 py-0.5 rounded ${opp.type === OpportunityType.JOB ? 'bg-blue-900/50 text-blue-300' : 'bg-green-900/50 text-green-300'}`}>
                   {opp.type}
                 </span>
                 <span className="text-xs text-gray-500">
                   {opp.location.address ? opp.location.address : 'Nearby'}
                 </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;
