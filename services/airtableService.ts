import { Creation, ImageModel, AirtableConfig } from '../types';

interface AirtableRecord {
  fields: {
    Prompt: string;
    Outfit: string;
    Background: string;
    Style: string;
    Model: ImageModel;
    AspectRatio?: string;
    ReferenceFaceUsed: boolean;
    CreatedAt: string;
    Media: string; // Will store image data URLs or a note for videos
  };
}

export async function uploadCreationToAirtable(
  creation: Omit<Creation, 'id'>, // The creation object might not have an ID yet
  model: ImageModel,
  config: AirtableConfig
): Promise<void> {
  const url = `https://api.airtable.com/v0/${config.baseId}/${config.tableName}`;
  const headers = {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  };

  const fields: AirtableRecord['fields'] = {
    Prompt: creation.prompt,
    Outfit: creation.outfit.name,
    Background: creation.background.name,
    Style: creation.style.name,
    Model: model,
    AspectRatio: creation.aspectRatio,
    ReferenceFaceUsed: !!creation.referenceFaceUrl,
    CreatedAt: creation.createdAt.toISOString(),
    Media: creation.type === 'image'
      ? creation.mediaUrls.join('\n\n') // Join base64 strings with newlines
      : 'Video was generated and downloaded. Blob URL cannot be stored.',
  };
  
  // Aspect ratio is undefined when a face is used, so let's handle that
  if (!fields.AspectRatio) {
      delete fields.AspectRatio;
  }

  const body = JSON.stringify({
    records: [{ fields }],
    typecast: true, // Allows Airtable to auto-detect cell formats
  });

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body,
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error('Airtable API Error:', errorData);
    throw new Error(`Airtable upload failed: ${errorData.error?.message || 'Unknown error'}`);
  }
}
