
import React, { useRef, useState } from 'react';
import { Asset, CategorizedAssets } from '../types';

interface AssetSelectorProps {
  title: string;
  categorizedAssets: CategorizedAssets[];
  selectedAsset: Asset;
  onSelect: (asset: Asset) => void;
  onImageChange: (assetName: string, newImageUrl: string) => void;
  isUploadable?: boolean;
  onUpload?: () => void;
  onDelete?: (assetId: number) => void;
}

const AssetSelector: React.FC<AssetSelectorProps> = (props) => {
  const { title, categorizedAssets, selectedAsset, onSelect, onImageChange, isUploadable, onUpload, onDelete } = props;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assetToEdit, setAssetToEdit] = useState<string | null>(null);

  const handleEditClick = (assetName: string) => {
    setAssetToEdit(assetName);
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && assetToEdit) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange(assetToEdit, reader.result as string);
        setAssetToEdit(null);
      };
      reader.readAsDataURL(file);
    }
    if (event.target) {
        event.target.value = '';
    }
  };

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold text-gray-100">{title}</h3>
        {isUploadable && (
          <button onClick={onUpload} className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors duration-300 text-sm flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
            Upload Custom Outfit
          </button>
        )}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      <div className="space-y-6">
        {categorizedAssets.map(({ category, assets }) => (
          <div key={category}>
            <h4 className="text-lg font-semibold mb-3 text-gray-300 border-b border-gray-700 pb-2">{category}</h4>
            <div className={`grid ${title === 'Outfits' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'} gap-4`}>
              {assets.map((asset) => (
                <div
                  key={asset.id ? `custom-${asset.id}` : asset.name}
                  onClick={() => onSelect(asset)}
                  className={`relative cursor-pointer rounded-lg overflow-hidden transition-all duration-300 ease-in-out transform hover:scale-105 group ${
                    (selectedAsset.id && selectedAsset.id === asset.id) || (!selectedAsset.id && selectedAsset.name === asset.name) ? 'ring-4 ring-indigo-500 shadow-lg' : 'ring-2 ring-gray-700 hover:ring-indigo-400'
                  }`}
                >
                  <img src={asset.imageUrl} alt={asset.name} className="w-full h-full object-cover aspect-[4/6]" />
                   {!asset.isCustom &&
                    <button
                        onClick={(e) => { e.stopPropagation(); handleEditClick(asset.name); }}
                        className="absolute top-2 right-2 p-1.5 bg-gray-900 bg-opacity-60 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-opacity-80 z-10"
                        title="Change image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                            <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                        </svg>
                    </button>
                   }
                   {asset.isCustom && onDelete &&
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(asset.id!); }}
                        className="absolute top-2 right-2 p-1.5 bg-red-600 bg-opacity-80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-700 z-10"
                        title="Delete custom outfit"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    </button>
                   }
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 p-2 transition-opacity duration-300 opacity-100 md:opacity-0 group-hover:opacity-100">
                    <p className="text-sm font-semibold text-white text-center truncate">{asset.name}</p>
                  </div>
                   {((selectedAsset.id && selectedAsset.id === asset.id) || (!selectedAsset.id && selectedAsset.name === asset.name)) && (
                     <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                     </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssetSelector;
