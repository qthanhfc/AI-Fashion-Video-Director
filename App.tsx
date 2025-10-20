// FIX: Replaced placeholder content with the full App component implementation.
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import StyleSelector from './components/StyleSelector';
import AssetSelector from './components/AssetSelector';
import CreativeStudio from './components/CreativeStudio';
import HistoryModal from './components/HistoryModal';
import {
  CATEGORIZED_FASHION_STYLES,
  CATEGORIZED_OUTFITS,
  CATEGORIZED_BACKGROUNDS,
  FASHION_STYLES,
  OUTFITS,
  BACKGROUNDS,
  IMAGE_MODELS
} from './constants';
import { generatePrompt, generateImages, generateVideo } from './services/geminiService';
import { addCreation, getCustomAssets, saveCustomAsset, addCustomOutfit, getAllCustomOutfits, deleteCustomOutfit } from './services/dbService';
import { uploadCreationToAirtable } from './services/airtableService';
import { Style, Asset, CategorizedAssets, VideoStatus, AspectRatio, ImageModel, AirtableConfig, AirtableUploadStatus, Creation } from './types';

function App() {
  const [selectedStyle, setSelectedStyle] = useState<Style>(FASHION_STYLES[0]);
  const [selectedOutfit, setSelectedOutfit] = useState<Asset>(OUTFITS[0]);
  const [selectedBackground, setSelectedBackground] = useState<Asset>(BACKGROUNDS[0]);
  const [selectedImageModel, setSelectedImageModel] = useState<ImageModel>(IMAGE_MODELS[0].id);

  const [prompt, setPrompt] = useState('');
  const [isPromptLoading, setIsPromptLoading] = useState(false);
  const [isPromptStale, setIsPromptStale] = useState(true);

  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [imageErrorMessage, setImageErrorMessage] = useState<string | null>(null);
  const [lastGeneratedAspectRatio, setLastGeneratedAspectRatio] = useState<AspectRatio>('16:9');

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<VideoStatus>('idle');
  const [videoErrorMessage, setVideoErrorMessage] = useState<string | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [faceImage, setFaceImage] = useState<{ data: string; mimeType: string } | null>(null);

  const [hasApiKey, setHasApiKey] = useState(false);
  const [isApiKeyCheckInProgress, setIsApiKeyCheckInProgress] = useState(true);

  const [categorizedOutfits, setCategorizedOutfits] = useState<CategorizedAssets[]>(CATEGORIZED_OUTFITS);
  const [categorizedBackgrounds, setCategorizedBackgrounds] = useState<CategorizedAssets[]>(CATEGORIZED_BACKGROUNDS);
  
  const [airtableConfig, setAirtableConfig] = useState<AirtableConfig | null>(() => {
    try {
      const savedConfig = localStorage.getItem('airtableConfig');
      return savedConfig ? JSON.parse(savedConfig) : null;
    } catch {
      return null;
    }
  });
  const [airtableUploadStatus, setAirtableUploadStatus] = useState<AirtableUploadStatus>('idle');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const outfitsRef = useRef<HTMLDivElement>(null);
  const backgroundsRef = useRef<HTMLDivElement>(null);
  const stylesRef = useRef<HTMLDivElement>(null);

  const checkApiKey = useCallback(async () => {
    setIsApiKeyCheckInProgress(true);
    if (window.aistudio) {
        try {
            const keySelected = await window.aistudio.hasSelectedApiKey();
            setHasApiKey(keySelected);
        } catch (e) {
            console.error("Error checking for API key:", e);
            setHasApiKey(false);
        }
    }
    setIsApiKeyCheckInProgress(false);
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);
    
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
        try {
            await window.aistudio.openSelectKey();
            // Optimistically assume the key selection was successful to avoid race conditions.
            // If the key is invalid, API calls will fail and reset this state.
            setHasApiKey(true);
        } catch (e) {
            console.error("Error opening select key dialog:", e);
        }
    }
  };
  
  const fetchCustomOutfits = useCallback(async () => {
    const customOutfits = await getAllCustomOutfits();
    const defaultCategories = CATEGORIZED_OUTFITS.filter(c => c.category !== '✨ Custom Outfits');

    if (customOutfits.length > 0) {
        const customCategory: CategorizedAssets = { category: '✨ Custom Outfits', assets: customOutfits };
        setCategorizedOutfits([customCategory, ...defaultCategories]);
    } else {
        setCategorizedOutfits(defaultCategories);
    }
  }, []);

  useEffect(() => {
    fetchCustomOutfits();
  }, [fetchCustomOutfits]);
  
  const handleUploadCustomOutfit = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
            const name = window.prompt('Enter a name for this outfit:', file.name.replace(/\.[^/.]+$/, ""));
            if (name) {
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const imageUrl = reader.result as string;
                    const newOutfit = { name, imageUrl };
                    const newId = await addCustomOutfit(newOutfit);
                    await fetchCustomOutfits();
                    setSelectedOutfit({ ...newOutfit, id: newId, isCustom: true, description: ''});
                };
                reader.readAsDataURL(file);
            }
        }
    };
    input.click();
  };
  
  const handleDeleteCustomOutfit = async (id: number) => {
      if(window.confirm('Are you sure you want to delete this custom outfit?')) {
          await deleteCustomOutfit(id);
          if (selectedOutfit.isCustom && selectedOutfit.id === id) {
              setSelectedOutfit(OUTFITS[0]);
          }
          await fetchCustomOutfits();
      }
  };

  const updateAssetImage = useCallback(async (assetName: string, newImageUrl: string, assetType: 'outfit' | 'background') => {
      await saveCustomAsset({ name: assetName, imageUrl: newImageUrl });
      
      const updateSetter = (setter: React.Dispatch<React.SetStateAction<CategorizedAssets[]>>) => {
          setter(prevAssets => prevAssets.map(category => ({
              ...category,
              assets: category.assets.map(asset => 
                  asset.name === assetName ? { ...asset, imageUrl: newImageUrl } : asset
              )
          })));
      };

      if (assetType === 'outfit') {
          updateSetter(setCategorizedOutfits);
          if(selectedOutfit.name === assetName) setSelectedOutfit(prev => ({...prev, imageUrl: newImageUrl}));
      } else {
          updateSetter(setCategorizedBackgrounds);
           if(selectedBackground.name === assetName) setSelectedBackground(prev => ({...prev, imageUrl: newImageUrl}));
      }
  }, [selectedOutfit.name, selectedBackground.name]);
  
  useEffect(() => {
    const loadCustomImages = async () => {
        const customImages = await getCustomAssets();
        
        const applyCustomImages = (categories: CategorizedAssets[], setter: React.Dispatch<React.SetStateAction<CategorizedAssets[]>>) => {
            setter(categories.map(cat => ({
                ...cat,
                assets: cat.assets.map(asset => ({
                    ...asset,
                    imageUrl: customImages[asset.name] || asset.imageUrl,
                })),
            })));
        };
        
        applyCustomImages(CATEGORIZED_OUTFITS, setCategorizedOutfits);
        applyCustomImages(CATEGORIZED_BACKGROUNDS, setCategorizedBackgrounds);
    };
    loadCustomImages();
  }, []);

  useEffect(() => {
    setIsPromptStale(true);
  }, [selectedStyle, selectedOutfit, selectedBackground, faceImage]);
  
  const handleSelectOutfit = (asset: Asset) => {
    setSelectedOutfit(asset);
    backgroundsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectBackground = (asset: Asset) => {
    setSelectedBackground(asset);
    stylesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectStyle = (style: Style) => {
    setSelectedStyle(style);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const handleGeneratePrompt = useCallback(async () => {
    setIsPromptLoading(true);
    const generated = await generatePrompt(selectedOutfit, selectedBackground, selectedStyle, !!faceImage);
    setPrompt(generated);
    setIsPromptLoading(false);
    setIsPromptStale(false);
  }, [selectedOutfit, selectedBackground, selectedStyle, faceImage]);

  const handleGenerateImages = useCallback(async (aspectRatio: AspectRatio) => {
    if (!prompt) {
      alert("Please generate a prompt first.");
      return;
    }
    setGeneratedImages([]);
    setImageErrorMessage(null);
    setIsImageLoading(true);
    setLastGeneratedAspectRatio(aspectRatio);
    setAirtableUploadStatus('idle');

    let outfitImage: { data: string, mimeType: string } | null = null;
    if (selectedOutfit.isCustom) {
        const response = await fetch(selectedOutfit.imageUrl);
        const blob = await response.blob();
        outfitImage = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ data: (reader.result as string).split(',')[1], mimeType: blob.type });
            reader.readAsDataURL(blob);
        });
    }

    try {
      const images = await generateImages(prompt, aspectRatio, faceImage, outfitImage, selectedImageModel);
      setGeneratedImages(images);

      const creation: Omit<Creation, 'id'> = { type: 'image', mediaUrls: images, prompt, outfit: selectedOutfit, background: selectedBackground, style: selectedStyle, aspectRatio, referenceFaceUrl: faceImage ? `data:${faceImage.mimeType};base64,${faceImage.data}` : undefined, createdAt: new Date() };
      await addCreation(creation);

      if (airtableConfig) {
          setAirtableUploadStatus('uploading');
          try {
            await uploadCreationToAirtable(creation, selectedImageModel, airtableConfig);
            setAirtableUploadStatus('success');
          } catch(e) {
            console.error("Airtable upload failed:", e);
            setAirtableUploadStatus('error');
          }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setImageErrorMessage(message);
      if (message.includes("API key not valid")) setHasApiKey(false);
    } finally {
      setIsImageLoading(false);
    }
  }, [prompt, faceImage, selectedImageModel, selectedOutfit, selectedBackground, selectedStyle, airtableConfig]);

  const handleGenerateVideo = useCallback(async () => {
    if (!prompt) {
      alert("Please generate a prompt first.");
      return;
    }
    if (!hasApiKey) {
        handleSelectKey();
        return;
    }
    setVideoUrl(null);
    setVideoStatus('generating');
    setVideoErrorMessage(null);
    setAirtableUploadStatus('idle');
    try {
      for await (const result of generateVideo(prompt)) {
        if (result.status === 'success' && result.url) {
          setVideoUrl(result.url);
          setVideoStatus('success');
          
          const creation: Omit<Creation, 'id'> = { type: 'video', mediaUrls: [result.url], prompt, outfit: selectedOutfit, background: selectedBackground, style: selectedStyle, aspectRatio: '16:9', referenceFaceUrl: faceImage ? `data:${faceImage.mimeType};base64,${faceImage.data}` : undefined, createdAt: new Date() };
          await addCreation(creation);

          if (airtableConfig) {
             setAirtableUploadStatus('uploading');
              try {
                await uploadCreationToAirtable(creation, 'gemini-2.5-flash-image', airtableConfig);
                setAirtableUploadStatus('success');
              } catch(e) {
                console.error("Airtable upload failed:", e);
                setAirtableUploadStatus('error');
              }
          }
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setVideoErrorMessage(message);
      setVideoStatus('error');
      if (message.includes("Requested entity was not found") || message.includes("API key not valid")) {
        setHasApiKey(false);
      }
    }
  }, [prompt, hasApiKey, selectedOutfit, selectedBackground, selectedStyle, faceImage, airtableConfig]);

  const handleSaveAirtableConfig = (config: AirtableConfig) => {
    localStorage.setItem('airtableConfig', JSON.stringify(config));
    setAirtableConfig(config);
  };
    
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const memoizedCreativeStudio = useMemo(() => (
    <CreativeStudio
      prompt={prompt} isPromptLoading={isPromptLoading} isPromptStale={isPromptStale} onGeneratePrompt={handleGeneratePrompt}
      onGenerateImages={handleGenerateImages} generatedImages={generatedImages} isImageLoading={isImageLoading} imageErrorMessage={imageErrorMessage} initialAspectRatio={lastGeneratedAspectRatio}
      faceImage={faceImage} onFaceImageChange={setFaceImage} selectedOutfit={selectedOutfit} selectedImageModel={selectedImageModel} onImageModelChange={setSelectedImageModel}
      onGenerateVideo={handleGenerateVideo} videoUrl={videoUrl} videoStatus={videoStatus} videoErrorMessage={videoErrorMessage}
      airtableConfig={airtableConfig} onSaveAirtableConfig={handleSaveAirtableConfig} airtableUploadStatus={airtableUploadStatus}
    />
  ), [ prompt, isPromptLoading, isPromptStale, handleGeneratePrompt, handleGenerateImages, generatedImages, isImageLoading, imageErrorMessage, lastGeneratedAspectRatio, faceImage, selectedOutfit, selectedImageModel, handleGenerateVideo, videoUrl, videoStatus, videoErrorMessage, airtableConfig, handleSaveAirtableConfig, airtableUploadStatus ]);

  if (isApiKeyCheckInProgress) return <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center"><p>Loading...</p></div>;

  if (!hasApiKey) {
    return (
        <div className="bg-gray-900 text-white min-h-screen flex flex-col items-center justify-center text-center p-8">
            <h1 className="text-3xl font-bold mb-4">Welcome to the AI Fashion Studio</h1>
            <p className="max-w-md mb-6 text-gray-400">To generate videos, this application requires a Google AI API key. Please select a key to continue.</p>
            <button onClick={handleSelectKey} className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors duration-300 shadow-lg text-lg">Select API Key</button>
             <p className="text-xs text-gray-500 mt-4 max-w-md">For more information on billing, please visit the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">official documentation</a>.</p>
        </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-30 border-b border-gray-700">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold">Men's Fashion AI Studio</h1>
            <button onClick={() => setIsHistoryModalOpen(true)} className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 text-sm">View History</button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-12">
            <div ref={outfitsRef}>
                <AssetSelector title="Outfits" categorizedAssets={categorizedOutfits} selectedAsset={selectedOutfit} onSelect={handleSelectOutfit} onImageChange={(name, url) => updateAssetImage(name, url, 'outfit')} isUploadable={true} onUpload={handleUploadCustomOutfit} onDelete={handleDeleteCustomOutfit} />
            </div>
             <div ref={backgroundsRef}>
                <AssetSelector title="Backgrounds" categorizedAssets={categorizedBackgrounds} selectedAsset={selectedBackground} onSelect={handleSelectBackground} onImageChange={(name, url) => updateAssetImage(name, url, 'background')} />
            </div>
            <div ref={stylesRef}>
                <StyleSelector categorizedStyles={CATEGORIZED_FASHION_STYLES} selectedStyle={selectedStyle} onSelect={handleSelectStyle} />
            </div>
          </div>
          <div className="relative">
            {memoizedCreativeStudio}
          </div>
        </div>
      </main>
      <HistoryModal isOpen={isHistoryModalOpen} onClose={() => setIsHistoryModalOpen(false)} />

      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 bg-indigo-600 text-white rounded-full p-3 shadow-lg hover:bg-indigo-700 transition-opacity duration-300 z-40 ${
          showScrollTop ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Scroll to top"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

export default App;
