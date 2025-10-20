
export interface Style {
  name: string;
  description: string;
}

export interface Asset {
  name: string;
  imageUrl: string;
  description: string;
  isCustom?: boolean;
  id?: number;
}

export interface CategorizedStyles {
  category: string;
  styles: Style[];
}

export interface CategorizedAssets {
  category: string;
  assets: Asset[];
}

export type ImageModel = 'imagen-4.0-generate-001' | 'gemini-2.5-flash-image';

export type VideoStatus = 'idle' | 'generating' | 'success' | 'error';

export type AspectRatio = '9:16' | '1:1' | '16:9';

export interface AirtableConfig {
  apiKey: string;
  baseId: string;
  tableName: string;
}

export type AirtableUploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface Creation {
  id: number;
  type: 'image' | 'video';
  mediaUrls: string[];
  prompt: string;
  outfit: Asset;
  background: Asset;
  style: Style;
  aspectRatio?: AspectRatio;
  referenceFaceUrl?: string;
  createdAt: Date;
}

// FIX: Moved the AIStudio interface inside the `declare global` block to make it a true global type and resolve declaration conflicts.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        aistudio?: AIStudio;
    }
}
