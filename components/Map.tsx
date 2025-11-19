import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Opportunity, OpportunityType } from '../types';

// Fix for Leaflet icon paths in bundlers (though we are loading CSS from CDN)
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  opportunities: Opportunity[];
  center: { lat: number; lng: number };
  onMarkerClick: (opp: Opportunity) => void;
}

const Map: React.FC<MapProps> = ({ opportunities, center, onMarkerClick }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current).setView([center.lat, center.lng], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        className: 'map-tiles' // Hook for CSS filter if needed for dark mode
      }).addTo(mapInstanceRef.current);
      
      // Dark mode filter for tiles
      const tiles = document.querySelectorAll('.leaflet-tile-pane');
      tiles.forEach(t => {
        (t as HTMLElement).style.filter = 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)';
      });
    }
  }, []);

  // Update markers when opportunities change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    opportunities.forEach(opp => {
      // Custom marker colors based on type
      const color = opp.type === OpportunityType.JOB ? '#3b82f6' : '#10b981'; // Blue for jobs, Green for services
      
      const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background-color: ${color};
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 0 10px ${color};
          position: relative;
        ">
          ${opp.trustScore >= 4 ? '<div class="pulse-ring"></div>' : ''}
        </div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker([opp.location.lat, opp.location.lng], { icon: customIcon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(`
          <div class="font-sans">
            <h3 class="font-bold text-lg mb-1">${opp.title}</h3>
            <p class="text-sm mb-2">${opp.description.substring(0, 60)}...</p>
            <div class="flex items-center justify-between">
               <span class="text-xs font-bold px-2 py-1 rounded ${opp.type === OpportunityType.JOB ? 'bg-blue-600' : 'bg-green-600'} text-white">${opp.type}</span>
               <span class="text-yellow-400 text-xs"><i class="fas fa-star mr-1"></i>${opp.trustScore}/5</span>
            </div>
          </div>
        `);
      
      marker.on('click', () => onMarkerClick(opp));
      markersRef.current.push(marker);
    });
  }, [opportunities, onMarkerClick]);

  // Recenter map if center prop changes significantly
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([center.lat, center.lng], mapInstanceRef.current.getZoom());
    }
  }, [center]);

  return <div ref={mapContainerRef} className="w-full h-full z-0" />;
};

export default Map;
