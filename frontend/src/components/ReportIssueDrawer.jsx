import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function ReportIssueDrawer() {
  const { setIsReportDrawerOpen, submitIssue, loading } = useApp();
  const [currentStep, setCurrentStep] = useState(1);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pothole');
  const [tags, setTags] = useState([]);
  const [address, setAddress] = useState('123 Civic Ave');
  const [enhancing, setEnhancing] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [userLocation, setUserLocation] = useState({ lat: 25.3176, lng: 82.9739 });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          console.log("[DRAWER] Geolocation permission denied, using default coordinates.");
        }
      );
    }
  }, []);

  const handleImageChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      
      setEnhancing(true);
      setEnhanced(false);

      try {
        const formData = new FormData();
        formData.append('image', file);

        console.log("[FRONTEND] Sending photo to Gemini analysis endpoint...");
        const response = await fetch(`http://localhost:5000/api/issues/analyze`, {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        
        if (data.success && data.analysis) {
          const analysis = data.analysis;
          console.log("[FRONTEND] Gemini Analysis Result:", analysis);
          
          if (analysis.Category) {
            setCategory(analysis.Category);
          }
          if (analysis['AI Analysis text']) {
            setDescription(analysis['AI Analysis text']);
          }
          
          const newTags = [];
          if (analysis.Priority === 'High' || analysis.Priority === 'Urgent') {
            newTags.push('Urgent');
            newTags.push('Hazardous');
          } else if (analysis.Priority === 'Medium') {
            newTags.push('Hazardous');
          }
          setTags(newTags);
        }
      } catch (err) {
        console.error("AI Gemini analysis endpoint failed:", err);
      } finally {
        setEnhancing(false);
        setEnhanced(true);
      }
    }
  };

  const handleMockImageSelect = async () => {
    const mockPngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const byteCharacters = atob(mockPngBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });
    const file = new File([blob], "mock-concern.png", { type: 'image/png' });

    setImageFile(file);
    setImagePreview("https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=600");
    
    setEnhancing(true);
    setEnhanced(false);

    try {
      const formData = new FormData();
      formData.append('image', file);

      console.log("[FRONTEND] Sending mock photo to Gemini analysis...");
      const response = await fetch(`http://localhost:5000/api/issues/analyze`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      
      if (data.success && data.analysis) {
        const analysis = data.analysis;
        console.log("[FRONTEND] Gemini Analysis Result:", analysis);
        if (analysis.Category) {
          setCategory(analysis.Category);
        }
        if (analysis['AI Analysis text']) {
          setDescription(analysis['AI Analysis text']);
        }
        
        const newTags = [];
        if (analysis.Priority === 'High' || analysis.Priority === 'Urgent') {
          newTags.push('Urgent');
          newTags.push('Hazardous');
        } else if (analysis.Priority === 'Medium') {
          newTags.push('Hazardous');
        }
        setTags(newTags);
      }
    } catch (err) {
      console.error("AI Gemini analysis mock failed:", err);
    } finally {
      setEnhancing(false);
      setEnhanced(true);
    }
  };

  const toggleTag = (tag) => {
    if (tags.includes(tag)) {
      setTags(tags.filter(t => t !== tag));
    } else {
      setTags([...tags, tag]);
    }
  };

  const handleNext = () => {
    if (currentStep === 1 && !imageFile) {
      alert("Please select or capture a photo first.");
      return;
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    if (imageFile) {
      formData.append('image', imageFile);
    }
    formData.append('description', description);
    formData.append('category', category);
    formData.append('tags', JSON.stringify(tags));
    formData.append('address', address);
    formData.append('latitude', String(userLocation.lat));
    formData.append('longitude', String(userLocation.lng));

    const result = await submitIssue(formData);
    if (result) {
      alert("Report successfully submitted! You earned +100 XP.");
    } else {
      alert("Failed to submit report. Please check server.");
    }
  };

  return (
    <div className="fixed inset-0 modal-overlay z-[100] flex items-end justify-center">
      {/* Slide-up Drawer */}
      <div className="bg-background w-full max-w-2xl rounded-t-[2rem] shadow-2xl drawer-up overflow-hidden max-h-[90vh] flex flex-col relative">
        
        {/* Handle bar */}
        <div className="w-full flex justify-center py-4">
          <div className="w-12 h-1.5 bg-outline-variant rounded-full"></div>
        </div>

        {/* Header */}
        <div className="px-container-margin pb-stack-md flex items-center justify-between">
          <div>
            <h2 className="font-display-lg-mobile text-display-lg-mobile text-on-background">Report Issue</h2>
            <div className="flex gap-2 mt-2">
              <div className={`h-1.5 rounded-full transition-all duration-300 ${currentStep >= 1 ? 'w-8 bg-primary' : 'w-4 bg-outline-variant'}`}></div>
              <div className={`h-1.5 rounded-full transition-all duration-300 ${currentStep >= 2 ? 'w-8 bg-primary' : 'w-4 bg-outline-variant'}`}></div>
              <div className={`h-1.5 rounded-full transition-all duration-300 ${currentStep >= 3 ? 'w-8 bg-primary' : 'w-4 bg-outline-variant'}`}></div>
            </div>
          </div>
          <button 
            onClick={() => setIsReportDrawerOpen(false)}
            className="material-symbols-outlined text-on-surface-variant p-2 hover:bg-surface-variant rounded-full transition-colors"
          >
            close
          </button>
        </div>

        {/* Steps Content Area */}
        <div className="flex-grow overflow-y-auto px-container-margin pb-28 pt-stack-md">
          
          {/* Step 1: Image Capture */}
          {currentStep === 1 && (
            <div className="space-y-stack-md">
              <div className="flex flex-col gap-stack-sm">
                <span className="text-primary font-label-md uppercase tracking-wider">Step 1</span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Capture the concern</h3>
              </div>

              <label className="relative group cursor-pointer border-2 border-dashed border-outline-variant hover:border-primary transition-colors bg-surface-container-low rounded-2xl h-72 flex flex-col items-center justify-center gap-stack-md overflow-hidden block">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageChange}
                />
                
                {imagePreview ? (
                  <div className="absolute inset-0 w-full h-full">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className={`w-full h-full object-cover ${enhancing ? 'brightness-50 grayscale' : ''}`}
                    />
                    
                    {enhancing && (
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white gap-2">
                        <span className="material-symbols-outlined animate-spin text-[32px]">sync</span>
                        <p className="font-label-md">AI Low-Light Enhancement running...</p>
                      </div>
                    )}
                    
                    {enhanced && !enhancing && (
                      <div className="absolute top-3 left-3 bg-primary text-on-primary px-3 py-1 rounded-full text-label-sm font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                        AI Enhanced
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 opacity-10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[120px]">photo_camera</span>
                    </div>
                    <div className="relative z-10 text-center px-8 flex flex-col items-center">
                      <div className="bg-primary-container text-on-primary-container p-4 rounded-full inline-flex mb-4">
                        <span className="material-symbols-outlined">add_a_photo</span>
                      </div>
                      <p className="font-headline-sm text-headline-sm mb-1 text-on-surface">Tap to upload or take photo</p>
                      <p className="text-on-surface-variant font-body-md">Low-light enhancement will be applied automatically</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleMockImageSelect();
                        }}
                        id="simulate-upload-btn"
                        className="mt-4 bg-primary text-on-primary px-4 py-2 rounded-full font-label-md text-label-md font-bold shadow-sm active:scale-95 transition-all"
                      >
                        Simulate Image Upload
                      </button>
                    </div>
                  </>
                )}
                
                {/* Decorative scanning line */}
                {enhancing && (
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-primary shadow-[0_0_8px_#004ac6] animate-[pulse_2s_infinite]"></div>
                )}
              </label>
            </div>
          )}

          {/* Step 2: Category suggestion */}
          {currentStep === 2 && (
            <div className="space-y-stack-md">
              <div className="flex flex-col gap-stack-sm">
                <span className="text-primary font-label-md uppercase tracking-wider">Step 2</span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Issue Classification</h3>
              </div>

              {imagePreview && (
                <div className="bg-surface-container-low p-stack-md rounded-2xl border border-outline-variant flex items-center gap-stack-md">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-dim flex-shrink-0">
                    <img className="w-full h-full object-cover" src={imagePreview} alt="Thumbnail" />
                  </div>
                  <div>
                    <p className="text-label-sm font-label-sm text-primary flex items-center gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[16px] fill-icon">auto_awesome</span>
                      AI Suggested
                    </p>
                    <p className="font-headline-sm text-headline-sm text-on-surface">Classification ready</p>
                  </div>
                </div>
              )}

              <div className="relative">
                <label className="block text-label-sm font-label-sm text-on-surface-variant mb-2 ml-1">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-14 bg-surface-container-low border border-outline-variant rounded-xl px-4 font-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all appearance-none text-on-surface"
                >
                  <option value="Pothole">Pothole</option>
                  <option value="Street Light Out">Street Light Out</option>
                  <option value="Graffiti">Graffiti</option>
                  <option value="Water Leak">Water Leak</option>
                  <option value="Sidewalk Damage">Sidewalk Damage</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-[3.25rem] pointer-events-none text-on-surface-variant">expand_more</span>
              </div>

              <div className="flex gap-2 flex-wrap">
                {['Hazardous', 'Urgent', 'Traffic Blocking'].map(tag => {
                  const isSelected = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${
                        isSelected 
                          ? 'bg-primary text-on-primary font-semibold' 
                          : 'bg-surface-container-high text-on-secondary-container hover:bg-primary-container hover:text-on-primary-container'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Location and Description */}
          {currentStep === 3 && (
            <div className="space-y-stack-md">
              <div className="flex flex-col gap-stack-sm">
                <span className="text-primary font-label-md uppercase tracking-wider">Step 3</span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Location & Details</h3>
              </div>

              {/* Map visual */}
              <div className="relative h-48 rounded-2xl overflow-hidden border border-outline-variant">
                <div 
                  className="w-full h-full bg-cover bg-center" 
                  style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAxqRnZAc11WCRJArUbXkbiWMdgAwVVz3qjIX3l0TCUGKLTpD2LfvALC1JSjngIvnJIO0eBhdW7p_NRfHHJruBgUGNR2IrrjJRPzBE_BEyCN4GwIDGUMpZg6Ofd64Ym3RlXRYxej3jUKaRxyqbMKhQMBnG3GWQ4Lu7WgszTeSL7Y12cJEWf_t0h1LckEN2nlA1LAp5e2fcTgCaSECnBL732kRl8jsepRXkGHbokOk9F2ZEZDQRJYTQD7K_QHYr6sk_oxIyR7DI_msMB')` }}
                ></div>
                <div className="absolute inset-0 map-gradient flex items-end p-4">
                  <div className="bg-surface-container-lowest rounded-lg p-3 shadow-sm flex items-center gap-2 w-full">
                    <span className="material-symbols-outlined text-primary fill-icon">location_on</span>
                    <input 
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="font-label-md text-on-surface bg-transparent border-none outline-none flex-grow"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-label-sm font-label-sm text-on-surface-variant ml-1">Description (Optional)</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the severity or any specific details..." 
                  className="w-full p-4 bg-surface-container-low border border-outline-variant rounded-xl font-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none text-on-surface"
                  rows={4}
                />
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-container-margin border-t border-outline-variant bg-background flex flex-col gap-3 absolute bottom-0 w-full z-10">
          <button 
            onClick={handleNext}
            disabled={loading}
            className="w-full h-14 bg-primary text-on-primary rounded-xl font-headline-sm shadow-[0px_8px_24px_rgba(37,99,235,0.2)] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Submitting...' : (currentStep === 3 ? 'Submit Report' : 'Continue')}</span>
            {!loading && (
              <span className="material-symbols-outlined">
                {currentStep === 3 ? 'send' : 'arrow_forward'}
              </span>
            )}
          </button>
          
          {currentStep > 1 && (
            <button 
              onClick={handleBack}
              className="w-full h-14 bg-transparent text-on-surface-variant font-label-md hover:bg-surface-variant rounded-xl transition-colors"
            >
              Back to previous step
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
