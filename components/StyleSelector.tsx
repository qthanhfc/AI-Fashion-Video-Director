
import React from 'react';
import { Style, CategorizedStyles } from '../types';

interface StyleSelectorProps {
  categorizedStyles: CategorizedStyles[];
  selectedStyle: Style;
  onSelect: (style: Style) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ categorizedStyles, selectedStyle, onSelect }) => {
  return (
    <div>
      <h3 className="text-2xl font-bold mb-4 text-gray-100">Choose a Style</h3>
      <div className="space-y-6">
        {categorizedStyles.map(({ category, styles }) => (
          <div key={category}>
            <h4 className="text-lg font-semibold mb-3 text-gray-300">{category}</h4>
            <div className="flex flex-wrap gap-3">
              {styles.map((style) => (
                <button
                  key={style.name}
                  onClick={() => onSelect(style)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                    selectedStyle.name === style.name
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
       <div className="mt-6 p-4 bg-gray-800 rounded-lg min-h-[60px]">
          <p className="text-sm text-gray-400">{selectedStyle.description}</p>
        </div>
    </div>
  );
};

export default StyleSelector;
