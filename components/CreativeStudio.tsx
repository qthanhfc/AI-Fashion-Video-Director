import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Asset, VideoStatus, AspectRatio, ImageModel, AirtableConfig, AirtableUploadStatus } from '../types';
import Loader from './Loader';
import { LOADING_MESSAGES, IMAGE_MODELS } from '../constants';

interface CreativeStudioProps {
  prompt: string;
  isPromptLoading: boolean;
  isPromptStale: boolean;
  onGeneratePrompt: () => void;
  
  onGenerateImages: (aspectRatio: AspectRatio) => void;
  generatedImages: string[];
  isImageLoading: boolean;
  imageErrorMessage: string | null;
  initialAspectRatio: AspectRatio;
  faceImage: { data: string; mimeType: string } | null;
  onFaceImageChange: (image: { data: string; mimeType: string } | null) => void;
  selectedOutfit: Asset;
  selectedImageModel: ImageModel;
  onImageModelChange: (model: ImageModel) => void;

  onGenerateVideo: () => void;
  videoUrl: string | null;
  videoStatus: VideoStatus;
  videoErrorMessage: string | null;

  airtableConfig: AirtableConfig | null;
  onSaveAirtableConfig: (config: AirtableConfig) => void;
  airtableUploadStatus: AirtableUploadStatus;
}

const AspectRatioButton: React.FC<{
  ratio: AspectRatio;
  label: string;
  icon: React.ReactElement;
  selectedRatio: AspectRatio;
  onClick: (ratio: AspectRatio) => void;
  disabled: boolean;
}> = ({ ratio, label, icon, selectedRatio, onClick, disabled }) => (
  <button
    onClick={() => onClick(ratio)}
    disabled={disabled}
    className={`flex-1 flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all duration-200 ${
      selectedRatio === ratio && !disabled
        ? 'bg-indigo-600 border-indigo-500 text-white'
        : 'bg-gray-700 border-gray-600'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600 hover:border-gray-500'}`}
  >
    {icon}
    <span className="text-xs font-semibold mt-1">{label}</span>
  </button>
);

const ModelSelectorButton: React.FC<{
  model: { id: ImageModel; name: string; description: string };
  selectedModel: ImageModel;
  onClick: (modelId: ImageModel) => void;
  disabled: boolean;
}> = ({ model, selectedModel, onClick, disabled }) => (
  <button
    onClick={() => onClick(model.id)}
    disabled={disabled}
    className={`flex-1 p-3 rounded-lg border-2 text-left transition-all duration-200 ${
      selectedModel === model.id && !disabled
        ? 'bg-indigo-600 border-indigo-500 text-white'
        : 'bg-gray-700 border-gray-600'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600 hover:border-gray-500'}`}
  >
    <p className="font-bold">{model.name}</p>
    <p className="text-xs mt-1">{model.description}</p>
  </button>
);

const AirtableSetup: React.FC<{
    initialConfig: AirtableConfig | null;
    onSave: (config: AirtableConfig) => void;
    uploadStatus: AirtableUploadStatus;
}> = ({ initialConfig, onSave, uploadStatus }) => {
    const [apiKey, setApiKey] = useState(initialConfig?.apiKey || '');
    const [baseId, setBaseId] = useState(initialConfig?.baseId || '');
    const [tableName, setTableName] = useState(initialConfig?.tableName || '');
    const [isSaved, setIsSaved] = useState(!!initialConfig);

    const handleSave = () => {
        if (apiKey && baseId && tableName) {
            onSave({ apiKey, baseId, tableName });
            setIsSaved(true);
        } else {
            alert('Please fill in all Airtable fields.');
        }
    };
    
    const statusIndicator = {
        idle: null,
        uploading: <span className="text-xs text-yellow-400 ml-2 animate-pulse">Uploading...</span>,
        success: <span className="text-xs text-green-400 ml-2">Upload Complete!</span>,
        error: <span className="text-xs text-red-400 ml-2">Upload Failed</span>,
    }[uploadStatus];

    return (
        <details className="bg-gray-900 rounded-lg group">
            <summary className="p-4 cursor-pointer flex justify-between items-center list-none">
                <div className="flex items-center">
                    <span className="font-bold text-gray-100">Step 4: Automate with Airtable</span>
                    <span className={`text-xs font-semibold ml-3 px-2 py-0.5 rounded-full ${isSaved ? 'bg-green-500/20 text-green-400' : 'bg-gray-600 text-gray-300'}`}>
                        {isSaved ? 'Configured' : 'Not Set Up'}
                    </span>
                    {statusIndicator}
                </div>
                <div className="transform transition-transform duration-300 group-open:rotate-90">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
            </summary>
            <div className="px-4 pb-4 border-t border-gray-700/50 space-y-4">
                 <div className="mt-4 text-xs text-gray-400 bg-gray-800 p-3 rounded-md">
                    <p className="font-semibold mb-2 text-gray-200">Instructions:</p>
                    <p>Create a new table in your Airtable base with these exact field names (case-sensitive):</p>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                        <li><code className="text-indigo-300">Prompt</code> (Long text)</li>
                        <li><code className="text-indigo-300">Outfit</code> (Single line text)</li>
                        <li><code className="text-indigo-300">Background</code> (Single line text)</li>
                        <li><code className="text-indigo-300">Style</code> (Single line text)</li>
                        <li><code className="text-indigo-300">Model</code> (Single line text)</li>
                        <li><code className="text-indigo-300">AspectRatio</code> (Single line text)</li>
                        <li><code className="text-indigo-300">ReferenceFaceUsed</code> (Checkbox)</li>
                        <li><code className="text-indigo-300">CreatedAt</code> (Created time)</li>
                        <li><code className="text-indigo-300">Media</code> (Long text)</li>
                    </ul>
                </div>
                <input type="password" value={apiKey} onChange={e => { setApiKey(e.target.value); setIsSaved(false); }} placeholder="Airtable API Key (pat...)" className="w-full bg-gray-800 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <input type="text" value={baseId} onChange={e => { setBaseId(e.target.value); setIsSaved(false); }} placeholder="Airtable Base ID (app...)" className="w-full bg-gray-800 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <input type="text" value={tableName} onChange={e => { setTableName(e.target.value); setIsSaved(false); }} placeholder="Airtable Table Name" className="w-full bg-gray-800 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <button onClick={handleSave} className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors duration-300">
                    {isSaved ? 'Update Configuration' : 'Save Configuration'}
                </button>
            </div>
        </details>
    );
};


const CreativeStudio: React.FC<CreativeStudioProps> = (props) => {
  const {
    prompt, isPromptLoading, isPromptStale, onGeneratePrompt,
    onGenerateImages, generatedImages, isImageLoading, imageErrorMessage, initialAspectRatio,
    faceImage, onFaceImageChange, selectedOutfit, selectedImageModel, onImageModelChange,
    onGenerateVideo, videoUrl, videoStatus, videoErrorMessage,
    airtableConfig, onSaveAirtableConfig, airtableUploadStatus
  } = props;

  const [currentLoadingMessage, setCurrentLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>(initialAspectRatio);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isModelLocked = !!faceImage || !!selectedOutfit.isCustom;


  useEffect(() => {
    let interval: number;
    if (videoStatus === 'generating') {
      let messageIndex = 0;
      setCurrentLoadingMessage(LOADING_MESSAGES[messageIndex]);
      interval = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
        setCurrentLoadingMessage(LOADING_MESSAGES[messageIndex]);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [videoStatus]);

  const showNextImage = useCallback(() => {
    if (fullscreenImageIndex === null) return;
    setFullscreenImageIndex((prevIndex) => (prevIndex! + 1) % generatedImages.length);
  }, [fullscreenImageIndex, generatedImages.length]);

  const showPrevImage = useCallback(() => {
    if (fullscreenImageIndex === null) return;
    setFullscreenImageIndex((prevIndex) => (prevIndex! - 1 + generatedImages.length) % generatedImages.length);
  }, [fullscreenImageIndex, generatedImages.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (fullscreenImageIndex === null) return;
      if (event.key === 'ArrowRight') {
        showNextImage();
      } else if (event.key === 'ArrowLeft') {
        showPrevImage();
      } else if (event.key === 'Escape') {
        setFullscreenImageIndex(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [fullscreenImageIndex, showNextImage, showPrevImage]);

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    generatedImages.forEach((url, index) => {
      setTimeout(() => {
        downloadImage(url, `generated-image-${index + 1}.png`);
      }, index * 500);
    });
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            onFaceImageChange({ data: base64String, mimeType: file.type });
        };
        reader.readAsDataURL(file);
    }
    if(event.target) {
      event.target.value = '';
    }
  };

  const isGenerationDisabled = isPromptLoading || !prompt || isPromptStale;

  return (
    <div className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto flex flex-col bg-gray-800/50 rounded-2xl p-6 space-y-6">
      <div>
        <h3 className="text-2xl font-bold mb-4 text-gray-100">AI Creative Prompt</h3>
        <div className="relative flex-grow min-h-[150px]">
          {isPromptLoading && (
            <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center rounded-lg z-20">
              <p className="text-gray-300">Generating prompt...</p>
            </div>
          )}
          {!isPromptLoading && isPromptStale && (
             <div className="absolute inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center rounded-lg z-10 p-4 backdrop-blur-sm">
              <p className="text-gray-300 mb-4 text-center font-semibold">Your selections have changed.</p>
              <button
                onClick={onGeneratePrompt}
                className="bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors duration-300 shadow-md text-base"
              >
                Update Prompt
              </button>
            </div>
          )}
          <textarea
            readOnly
            value={prompt}
            className={`w-full h-full min-h-[150px] p-4 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-opacity duration-300 ${isPromptStale && !isPromptLoading ? 'opacity-40' : ''}`}
            placeholder="Your generated prompt will appear here..."
          />
        </div>
      </div>

      <hr className="border-gray-700" />
      
       <div>
        <h3 className="text-xl font-bold mb-4 text-gray-100">Step 1: Use a Fixed Face <span className="text-sm font-normal text-gray-400">(Optional)</span></h3>
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/png, image/jpeg, image/webp"
        />
        {faceImage ? (
            <div className="flex items-center space-x-4">
                <img src={`data:${faceImage.mimeType};base64,${faceImage.data}`} alt="Reference face" className="w-20 h-20 rounded-full object-cover border-2 border-indigo-400"/>
                <button 
                    onClick={() => onFaceImageChange(null)}
                    className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-300"
                >
                    Remove Face
                </button>
            </div>
        ) : (
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-600 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-500 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.52 19c.64-2.2 1.84-3 3.22-3h6.52c1.38 0 2.58.8 3.22 3"/><circle cx="12" cy="10" r="3"/><circle cx="12" cy="12" r="10"/></svg>
                <span className="text-gray-400 font-semibold">Upload Face Image</span>
                <span className="text-xs text-gray-500 mt-1">For a consistent character</span>
            </button>
        )}
      </div>

      <hr className="border-gray-700" />

      <div>
        <h3 className="text-xl font-bold mb-4 text-gray-100">Step 2: Generate Images</h3>
        <div className="space-y-4">
            <div className='space-y-2'>
              <p className="text-sm font-semibold text-gray-300">Choose Generation Model</p>
              <div className="flex gap-3">
                  {IMAGE_MODELS.map(model => (
                      <ModelSelectorButton
                          key={model.id}
                          model={model}
                          selectedModel={isModelLocked ? 'gemini-2.5-flash-image' : selectedImageModel}
                          onClick={onImageModelChange}
                          disabled={isModelLocked}
                      />
                  ))}
              </div>
              {isModelLocked && <p className="text-xs text-center text-gray-400">Model is locked to Gemini Flash Image when using a reference face or custom outfit.</p>}
            </div>
            <div className='space-y-2'>
                <p className="text-sm font-semibold text-gray-300">Choose Aspect Ratio</p>
                <div className="flex gap-3">
                    <AspectRatioButton ratio="9:16" label="Portrait" selectedRatio={selectedAspectRatio} onClick={setSelectedAspectRatio} disabled={isModelLocked} icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="18" rx="2" ry="2"></rect></svg>} />
                    <AspectRatioButton ratio="1:1" label="Square" selectedRatio={selectedAspectRatio} onClick={setSelectedAspectRatio} disabled={isModelLocked} icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>} />
                    <AspectRatioButton ratio="16:9" label="Landscape" selectedRatio={selectedAspectRatio} onClick={setSelectedAspectRatio} disabled={isModelLocked} icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" ry="2"></rect></svg>} />
                </div>
                 {isModelLocked && <p className="text-xs text-center text-gray-400">Aspect ratio is determined by the reference image.</p>}
            </div>
            <button
                onClick={() => onGenerateImages(selectedAspectRatio)}
                disabled={isGenerationDisabled || isImageLoading}
                className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-300 shadow-lg text-lg"
            >
                {isImageLoading ? 'Generating & Downloading...' : 'Generate 4 Images'}
            </button>
             <div className="min-h-[100px] w-full flex items-center justify-center">
                {isImageLoading && <Loader message="Creating image variations..." />}
                {imageErrorMessage && !isImageLoading && (
                    <div className="text-center text-red-400 p-2">
                        <h4 className="font-bold">Image Generation Failed</h4>
                        <p className="text-sm">{imageErrorMessage}</p>
                    </div>
                )}
                {!isImageLoading && generatedImages.length === 0 && !imageErrorMessage && (
                    <div className="w-full grid grid-cols-2 gap-2">
                        {Array.from({ length: 4 }).map((_, index) => {
                            const aspectClass = {
                                '9:16': 'aspect-[9/16]',
                                '16:9': 'aspect-[16/9]',
                                '1:1': 'aspect-square',
                            }[selectedAspectRatio];
                            return (
                                <div key={index} className={`bg-gray-700/50 rounded-md flex items-center justify-center ${aspectClass}`}>
                                    <svg className="w-8 h-8 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            )
                        })}
                    </div>
                )}
                {generatedImages.length > 0 && !isImageLoading && (
                    <div className='w-full space-y-3'>
                        <div className="grid grid-cols-2 gap-2">
                            {generatedImages.map((image, index) => {
                                 const aspectClass = {
                                    '9:16': 'aspect-[9/16]',
                                    '16:9': 'aspect-[16/9]',
                                    '1:1': 'aspect-square',
                                }[selectedAspectRatio];
                                return (
                                <div key={index} className={`relative group ${isModelLocked ? '' : aspectClass}`}>
                                    <img src={image} alt={`Generated variation ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center gap-2">
                                        <button onClick={() => setFullscreenImageIndex(index)} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-white/80 text-black rounded-full" title="View fullscreen">
                                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                                        </button>
                                        <button onClick={() => downloadImage(image, `generated-image-${index + 1}.png`)} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-white/80 text-black rounded-full" title="Download image">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                        </button>
                                    </div>
                                </div>
                            )})}
                        </div>
                        <button
                            onClick={handleDownloadAll}
                            className="w-full bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-300 text-sm"
                        >
                            Download All Images
                        </button>
                    </div>
                )}
             </div>
        </div>
      </div>
      
       {/* Separator */}
      <hr className="border-gray-700" />

      {/* Video Generation Section */}
      <div>
        <h3 className="text-xl font-bold mb-4 text-gray-100">Step 3: Generate Video</h3>
        <button
            onClick={onGenerateVideo}
            disabled={isGenerationDisabled || videoStatus === 'generating'}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-300 shadow-lg text-lg"
        >
            {videoStatus === 'generating' ? 'Generating & Downloading...' : 'Generate Video'}
        </button>
        <div className="mt-4 bg-gray-900 rounded-lg flex items-center justify-center aspect-video">
            {videoStatus === 'generating' && <Loader message={currentLoadingMessage} />}
            {videoStatus === 'error' && (
            <div className="text-center text-red-400 p-4">
                <h4 className="font-bold text-lg">Generation Failed</h4>
                <p className="text-sm">{videoErrorMessage}</p>
            </div>
            )}
            {videoStatus === 'success' && videoUrl && (
            <video src={videoUrl} controls autoPlay loop className="w-full h-full rounded-lg object-contain" />
            )}
            {videoStatus === 'idle' && (
            <div className="text-center text-gray-500 p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.55a1 1 0 011.45.89V15.1a1 1 0 01-1.45.89L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <p className="mt-2 text-sm">Your generated video will appear here.</p>
            </div>
            )}
        </div>
      </div>

       {/* Separator */}
      <hr className="border-gray-700" />
      
      {/* Airtable Section */}
      <AirtableSetup
        initialConfig={airtableConfig}
        onSave={onSaveAirtableConfig}
        uploadStatus={airtableUploadStatus}
      />


      {fullscreenImageIndex !== null && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
            onClick={() => setFullscreenImageIndex(null)}
        >
            <button 
                onClick={(e) => { e.stopPropagation(); showPrevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-[51] p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors text-white"
                aria-label="Previous image"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>

            <img 
                src={generatedImages[fullscreenImageIndex]}
                alt={`Fullscreen generated image ${fullscreenImageIndex + 1}`} 
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />

            <button 
                onClick={(e) => { e.stopPropagation(); showNextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-[51] p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors text-white"
                aria-label="Next image"
            >
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button 
                onClick={() => setFullscreenImageIndex(null)}
                className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-[51]"
                title="Close fullscreen"
                aria-label="Close fullscreen"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
    )}
    </div>
  );
};

export default CreativeStudio;
