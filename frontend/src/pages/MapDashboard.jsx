import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { GoogleMap, useJsApiLoader, MarkerF, Autocomplete } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const varanasiCenter = {
  lat: 25.3176,
  lng: 82.9739
};

const LIBRARIES = ['places'];

export default function MapDashboard() {
  const { issues, verifyIssue } = useApp();
  const navigate = useNavigate();
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [mapCenter, setMapCenter] = useState(varanasiCenter);
  const [zoom, setZoom] = useState(13);
  const mapRef = useRef(null);
  const [autocomplete, setAutocomplete] = useState(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES
  });

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_google_maps_api_key_here' || apiKey.trim() === '') {
      console.error(
        "[API KEY WARNING] VITE_GOOGLE_MAPS_API_KEY is undefined or set to a placeholder! " +
        "Please attach your active Google Cloud Console API key to the environment configuration (.env file) in the frontend directory."
      );
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          console.log("[GEOLOCATION] Live user coordinates obtained:", userCoords);
          setMapCenter(userCoords);
        },
        (error) => {
          console.warn("[GEOLOCATION] Geolocation permission denied/failed, falling back to Varanasi:", error);
          setMapCenter(varanasiCenter);
        }
      );
    } else {
      console.warn("[GEOLOCATION] Native Geolocation API not supported by browser.");
      setMapCenter(varanasiCenter);
    }
  }, []);

  const handleVerify = async (e, id) => {
    e.stopPropagation();
    const success = await verifyIssue(id);
    if (success && selectedIssue && selectedIssue.id === id) {
      setSelectedIssue(prev => ({
        ...prev,
        verifications: prev.verifications + 1
      }));
    }
  };

  const handleViewHotspot = () => {
    let targetCoords = { lat: 25.3176, lng: 82.9739 }; // Fallback: Varanasi, India
    
    if (issues && issues.length > 0 && issues[0]) {
      targetCoords = {
        lat: issues[0].latitude,
        lng: issues[0].longitude
      };
      console.log("[MAP] Panning smoothly to coordinates of the first issue:", targetCoords);
    } else {
      console.log("[MAP] Issues array is empty, staying on Varanasi localized center:", targetCoords);
    }
    
    if (mapRef.current) {
      mapRef.current.panTo(targetCoords);
    }
    setMapCenter(targetCoords);
    setZoom(15);
  };

  const onAutocompleteLoad = (autocompleteInstance) => {
    setAutocomplete(autocompleteInstance);
  };

  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        const newCoords = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        console.log("[MAP] Place searched, panning to:", newCoords);
        setMapCenter(newCoords);
        setZoom(15);
        if (mapRef.current) {
          mapRef.current.panTo(newCoords);
        }
      }
    } else {
      console.warn("Autocomplete is not loaded yet!");
    }
  };

  return (
    <div className="px-container-margin py-stack-lg space-y-stack-lg max-w-4xl mx-auto">
      {/* Predictive Insights Banner */}
      <section className="mt-2">
        <div className="relative overflow-hidden rounded-xl bg-primary-container p-6 text-on-primary-container shadow-sm">
          <div className="absolute top-0 right-0 p-4 opacity-25">
            <span className="material-symbols-outlined text-[80px]">query_stats</span>
          </div>
          <div className="relative z-10">
            <span className="font-label-sm text-label-sm uppercase tracking-wider mb-2 block opacity-90 font-semibold">
              Predictive Insights
            </span>
            <h2 className="font-headline-md text-headline-md mb-2 font-bold">
              Trending: Water leakages in Ward 4
            </h2>
            <p className="font-body-md text-body-md opacity-90 max-w-md leading-relaxed">
              Data shows a 40% increase in reports near the central reservoir. Your verification could help prioritize repairs.
            </p>
            <button 
              onClick={handleViewHotspot}
              className="mt-4 bg-white text-primary px-5 py-2 rounded-full font-label-md text-label-md font-bold hover:bg-surface-container-high transition-colors shadow-sm"
            >
              View Hotspot
            </button>
          </div>
        </div>
      </section>

      {/* Map Interface Area */}
      <section className="space-y-stack-sm">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Local Concerns Map</h3>
        <p className="font-body-md text-body-md text-on-surface-variant font-medium">Click on any marker to inspect and verify issues.</p>
        
        <div className="relative h-96 w-full rounded-2xl overflow-hidden border border-outline-variant/30 shadow-md bg-surface-container-low">
          {loadError ? (
            <div className="w-full h-full flex items-center justify-center p-4">
              <p className="text-error font-medium">Failed to load Google Maps Platform.</p>
            </div>
          ) : isLoaded ? (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              zoom={zoom}
              center={mapCenter}
              onLoad={(map) => { mapRef.current = map; }}
              onUnmount={() => { mapRef.current = null; }}
              options={{
                disableDefaultUI: true,
                zoomControl: true,
                gestureHandling: 'greedy',
                draggable: true
              }}
            >
              <Autocomplete
                onLoad={onAutocompleteLoad}
                onPlaceChanged={onPlaceChanged}
              >
                <input
                  type="text"
                  placeholder="Search neighborhoods or streets..."
                  className="absolute top-4 left-4 z-50 w-72 h-10 px-4 rounded-xl border border-outline-variant bg-white/95 backdrop-blur-sm shadow-md font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  onClick={(e) => e.stopPropagation()}
                />
              </Autocomplete>

              {issues.map(issue => (
                <MarkerF
                  key={issue.id}
                  position={{ lat: issue.latitude, lng: issue.longitude }}
                  onClick={() => setSelectedIssue(issue)}
                  title={issue.title}
                />
              ))}
            </GoogleMap>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[32px] text-primary">sync</span>
              <p className="text-on-surface-variant font-medium">Loading Google Maps...</p>
            </div>
          )}

          {/* Mini Detail Overlay Card */}
          {selectedIssue && (
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-outline-variant/30 flex gap-stack-md items-center animate-[slideUp_0.3s_ease] z-40">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-dim shrink-0">
                <img 
                  className="w-full h-full object-cover" 
                  src={selectedIssue.imageUrl} 
                  alt={selectedIssue.title} 
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=400';
                  }}
                />
              </div>
              <div className="flex-grow min-w-0">
                <h4 className="font-semibold text-body-md text-on-surface truncate">{selectedIssue.title}</h4>
                <p className="text-label-sm text-on-surface-variant flex items-center gap-1 font-medium mt-0.5">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {selectedIssue.address}
                </p>
                <div className="flex gap-2 items-center mt-2">
                  <button 
                    onClick={(e) => handleVerify(e, selectedIssue.id)}
                    className="bg-primary text-on-primary px-3 py-1 rounded-md text-label-sm font-semibold flex items-center gap-1 active:scale-95 transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    Verify ({selectedIssue.verifications})
                  </button>
                  <button 
                    onClick={() => navigate(`/issue/${selectedIssue.id}`)}
                    className="text-primary hover:underline text-label-sm font-semibold flex items-center gap-0.5"
                  >
                    View Details
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                </div>
              </div>
              <button 
                onClick={() => setSelectedIssue(null)}
                className="material-symbols-outlined text-on-surface-variant hover:bg-surface-container-high rounded-full p-1 self-start"
              >
                close
              </button>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
