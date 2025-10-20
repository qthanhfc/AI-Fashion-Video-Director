import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Creation, AspectRatio } from '../types';
import { getAllCreations, deleteCreation } from '../services/dbService';
import Loader from './Loader';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SortOption = 'newest' | 'oldest';
type ActiveTab = 'images' | 'videos';

const ButtonGroupFilter: React.FC<{
    label: string;
    options: { value: string; label: string }[];
    selectedValue: string;
    onChange: (value: string) => void;
}> = ({ label, options, selectedValue, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
        <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg">
            {options.map(({ value, label: optionLabel }) => (
                <button
                    key={value}
                    onClick={() => onChange(value)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors text-center ${
                        selectedValue === value ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                    {optionLabel}
                </button>
            ))}
        </div>
    </div>
);


const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose }) => {
  const [creations, setCreations] = useState<Creation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('images');
  const [sort, setSort] = useState<SortOption>('newest');
  
  // Filter states
  const [filterAspectRatio, setFilterAspectRatio] = useState<AspectRatio | 'all'>('all');
  const [filterCombination, setFilterCombination] = useState<string>('all');
 
  // Fullscreen state
  const [fullscreenImage, setFullscreenImage] = useState<{ creation: Creation; index: number } | null>(null);
  const [copiedPromptId, setCopiedPromptId] = useState<number | null>(null);


  useEffect(() => {
    if (isOpen) {
      const fetchCreations = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const data = await getAllCreations();
          setCreations(data);
        } catch (e) {
          setError('Failed to load history. Please try again.');
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      };
      fetchCreations();
    }
  }, [isOpen]);

  const showNextImage = useCallback(() => {
    if (!fullscreenImage) return;
    const nextIndex = (fullscreenImage.index + 1) % fullscreenImage.creation.mediaUrls.length;
    setFullscreenImage({ ...fullscreenImage, index: nextIndex });
  }, [fullscreenImage]);

  const showPrevImage = useCallback(() => {
      if (!fullscreenImage) return;
      const prevIndex = (fullscreenImage.index - 1 + fullscreenImage.creation.mediaUrls.length) % fullscreenImage.creation.mediaUrls.length;
      setFullscreenImage({ ...fullscreenImage, index: prevIndex });
  }, [fullscreenImage]);

  useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
          if (fullscreenImage === null) return;
          if (event.key === 'ArrowRight') showNextImage();
          else if (event.key === 'ArrowLeft') showPrevImage();
          else if (event.key === 'Escape') setFullscreenImage(null);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenImage, showNextImage, showPrevImage]);


  const handleDelete = async (id: number | undefined) => {
    if (id === undefined) return;
    if (confirm('Are you sure you want to delete this item?')) {
        try {
            await deleteCreation(id);
            setCreations(prev => prev.filter(c => c.id !== id));
        } catch (e) {
            alert('Failed to delete item.');
            console.error(e);
        }
    }
  };

  const resetFilters = () => {
    setFilterAspectRatio('all');
    setFilterCombination('all');
  };

  const filteredAndSortedCreations = useMemo(() => {
    let result = creations.filter(c => activeTab === 'images' ? c.type === 'image' : c.type === 'video');

    if (filterCombination !== 'all') {
      const [outfit, background, style] = filterCombination.split(' | ');
      result = result.filter(c =>
          c.outfit.name === outfit &&
          c.background.name === background &&
          c.style.name === style
      );
    }
    
    if (activeTab === 'images' && filterAspectRatio !== 'all') {
      result = result.filter(c => c.aspectRatio === filterAspectRatio);
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      // FIX: Corrected a typo in the sort logic. It should compare dateA with dateB.
      return sort === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [creations, activeTab, sort, filterAspectRatio, filterCombination]);


  const styleCombinations = useMemo(() => {
    const combos = new Set<string>();
    creations.forEach(c => {
      const key = `${c.outfit.name} | ${c.background.name} | ${c.style.name}`;
      combos.add(key);
    });
    return Array.from(combos);
  }, [creations]);


  if (!isOpen) return null;

  const downloadMedia = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = (creation: Creation) => {
    if (creation.type === 'video') {
        downloadMedia(creation.mediaUrls[0], `creation-video-${creation.id}.mp4`);
    } else {
        creation.mediaUrls.forEach((url, index) => {
            setTimeout(() => {
               downloadMedia(url, `creation-image-${creation.id}-${index + 1}.png`);
            }, index * 300);
        });
    }
  };
  
  return (
    <>
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-900 text-white w-full h-full shadow-2xl flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <header className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
          <h2 className="text-2xl font-bold">Creation History</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </header>

        <div className="flex flex-grow overflow-hidden">
          {/* Sidebar */}
          <aside className="w-72 p-4 border-r border-gray-700 overflow-y-auto space-y-6 flex-shrink-0">
            <h3 className="text-lg font-semibold text-gray-200">Sort & Filter</h3>
            
            <ButtonGroupFilter
                label="Sort by Date"
                options={[{ value: 'newest', label: 'Newest' }, { value: 'oldest', label: 'Oldest' }]}
                selectedValue={sort}
                onChange={(value) => setSort(value as SortOption)}
            />
            
            {activeTab === 'images' && (
                <ButtonGroupFilter
                    label="Aspect Ratio"
                    options={[
                        { value: 'all', label: 'All' },
                        { value: '9:16', label: '9:16' },
                        { value: '1:1', label: '1:1' },
                        { value: '16:9', label: '16:9' },
                    ]}
                    selectedValue={filterAspectRatio}
                    onChange={(value) => setFilterAspectRatio(value as AspectRatio | 'all')}
                />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Style Combination</label>
              <select value={filterCombination} onChange={e => setFilterCombination(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="all">All Combinations</option>
                  {styleCombinations.map(combo => <option key={combo} value={combo}>{combo.replace(/ \| /g, ' - ')}</option>)}
              </select>
            </div>

            <button onClick={resetFilters} className="w-full mt-4 py-2 px-4 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-md transition-colors">
                Reset Filters
            </button>
          </aside>

          {/* Main Content */}
          <main className="flex-grow flex flex-col">
            <div className="p-4 border-b border-gray-700 flex-shrink-0">
              <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg max-w-xs">
                <button onClick={() => setActiveTab('images')} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${activeTab === 'images' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Images</button>
                <button onClick={() => setActiveTab('videos')} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${activeTab === 'videos' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Videos</button>
              </div>
            </div>

            <div className="flex-grow overflow-y-auto p-4">
              {isLoading && <div className="flex justify-center items-center h-full"><Loader message="Loading history..." /></div>}
              {error && <div className="text-center text-red-400">{error}</div>}
              {!isLoading && !error && (
                filteredAndSortedCreations.length > 0 ? (
                  <div className={`grid gap-4 ${activeTab === 'images' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                    {filteredAndSortedCreations.map(creation => (
                        <div key={creation.id} className={`bg-gray-800 rounded-lg overflow-hidden group relative`}>
                            {creation.referenceFaceUrl && (
                                <img src={creation.referenceFaceUrl} alt="Reference face" title="Reference Face Used" className="absolute bottom-2 right-2 w-8 h-8 rounded-full object-cover border-2 border-indigo-400 z-10" />
                            )}
                            {creation.type === 'image' ? (
                                <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
                                  {creation.mediaUrls.map((url, index) => (
                                    <div key={index} className="relative group/image">
                                        <img src={url} alt={`Generated sub-image ${index + 1}`} className="w-full h-full object-cover cursor-pointer" onClick={() => setFullscreenImage({ creation, index })}/>
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover/image:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover/image:opacity-100" onClick={() => setFullscreenImage({ creation, index })}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                                        </div>
                                    </div>
                                  ))}
                                </div>
                            ) : (
                                <video src={creation.mediaUrls[0]} controls loop className="w-full h-full object-cover" />
                            )}
                             <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all p-3 flex flex-col justify-end pointer-events-none">
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <p className="text-xs text-gray-300 mb-2">{new Date(creation.createdAt).toLocaleString()}</p>
                                    <div className="text-xs space-y-1">
                                      <p><span className="font-semibold text-gray-200">Outfit:</span> {creation.outfit.name}</p>
                                      <p><span className="font-semibold text-gray-200">Background:</span> {creation.background.name}</p>
                                      <p><span className="font-semibold text-gray-200">Style:</span> {creation.style.name}</p>
                                    </div>
                                    <div className="mt-2 pt-2 border-t border-gray-700/50">
                                        <p
                                            className="text-xs text-gray-400 italic truncate cursor-pointer hover:text-gray-200 transition-colors pointer-events-auto"
                                            title="Click to copy full prompt"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (creation.id === undefined) return;
                                                navigator.clipboard.writeText(creation.prompt);
                                                setCopiedPromptId(creation.id);
                                                setTimeout(() => setCopiedPromptId(null), 2000);
                                            }}
                                        >
                                            <span className="font-semibold text-gray-300 not-italic">Prompt: </span>
                                            {copiedPromptId === creation.id ? (
                                                <span className="text-indigo-400 not-italic font-bold">Copied!</span>
                                            ) : (
                                                creation.prompt
                                            )}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 mt-3 pointer-events-auto">
                                        <button onClick={() => handleDownload(creation)} className="p-2 bg-white/20 rounded-full hover:bg-white/40" title={creation.type === 'image' ? "Download all 4 images" : "Download video"}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                        </button>
                                         <button onClick={() => handleDelete(creation.id)} className="p-2 bg-red-600/50 rounded-full hover:bg-red-600/80" title="Delete">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="text-lg font-semibold">No {activeTab} found</p>
                    <p className="text-sm">Creations will appear here after you generate them.</p>
                  </div>
                )
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
     {fullscreenImage !== null && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[60] p-4 backdrop-blur-sm"
            onClick={() => setFullscreenImage(null)}
        >
            <button 
                onClick={(e) => { e.stopPropagation(); showPrevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-[61] p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors text-white"
                aria-label="Previous image"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>

            <img 
                src={fullscreenImage.creation.mediaUrls[fullscreenImage.index]}
                alt={`Fullscreen generated image ${fullscreenImage.index + 1}`} 
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />

            <button 
                onClick={(e) => { e.stopPropagation(); showNextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-[61] p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors text-white"
                aria-label="Next image"
            >
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button 
                onClick={() => setFullscreenImage(null)}
                className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-[61]"
                title="Close fullscreen"
                aria-label="Close fullscreen"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
    )}
    </>
  );
};

export default HistoryModal;