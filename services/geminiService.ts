
import { GoogleGenAI, Modality } from "@google/genai";
import { Style, Asset, AspectRatio, ImageModel } from '../types';

const getGenAIClient = () => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function generatePrompt(outfit: Asset, background: Asset, style: Style, isFaceProvided: boolean): Promise<string> {
    const ai = getGenAIClient();

    const modelDescription = isFaceProvided
      ? 'The model is a young man with the face from the reference image'
      : 'The model is a healthy, fair-skinned 20-year-old Vietnamese young man';

    const prompt = `
      Create a short, cinematic video generation prompt for a men's fashion advertisement.
      The prompt should be in English, highly descriptive, and focus on movement, mood, and visual detail.

      Details:
      - Model/Outfit: ${modelDescription}. ${outfit.description}.
      - Background/Setting: ${background.description}.
      - Style/Mood: ${style.name} - ${style.description}.

      Generate a single paragraph prompt that captures the essence of this combination. Example: "A man confidently walks through a bustling city street at night, the neon lights reflecting off his sleek leather jacket. The camera follows him in a smooth, tracking shot, capturing the texture of the fabric and the determined look in his eyes. The mood is cool, modern, and effortlessly stylish."
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating prompt:", error);
        return "Error: Could not generate a prompt. Please try again.";
    }
}

const generateWithImagen = async (ai: GoogleGenAI, prompt: string, aspectRatio: AspectRatio): Promise<string[]> => {
    const imagePrompt = `${prompt}, high quality fashion photography, cinematic, detailed, sharp focus`;
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: imagePrompt,
        config: {
            numberOfImages: 4,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
        },
    });

    if (!response.generatedImages || response.generatedImages.length < 4) {
        throw new Error("Image generation did not return the expected number of images.");
    }
    return response.generatedImages.map(img => {
        if (!img.image?.imageBytes) {
            throw new Error("Image data (imageBytes) is missing in one of the API responses.");
        }
        return `data:image/png;base64,${img.image.imageBytes}`;
    });
};

const generateWithFlashImage = async (
    ai: GoogleGenAI,
    prompt: string,
    faceImage: { data: string; mimeType: string } | null,
    outfitImage: { data: string; mimeType: string } | null
): Promise<string[]> => {
    const fullPrompt = `${prompt}, ${faceImage ? 'use the face from the provided image for the model, ' : ''}${outfitImage ? 'dress the model in the provided outfit, ' : ''}high quality fashion photography, cinematic, detailed, sharp focus.`;
    
    const parts: ({ text: string } | { inlineData: { data: string, mimeType: string }})[] = [{ text: fullPrompt }];
    
    if (outfitImage) {
        parts.unshift({
            inlineData: {
                data: outfitImage.data,
                mimeType: outfitImage.mimeType,
            },
        });
    }
    if (faceImage) {
        parts.unshift({
            inlineData: {
                data: faceImage.data,
                mimeType: faceImage.mimeType,
            },
        });
    }
    
    const generationPromises = Array(4).fill(0).map(() => 
        ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        })
    );

    const responses = await Promise.all(generationPromises);
    return responses.map(response => {
        const part = response.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData?.data) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
        throw new Error("Image generation with reference media failed to return image data in one of the responses.");
    });
};

export async function generateImages(
    prompt: string,
    aspectRatio: AspectRatio,
    faceImage: { data: string; mimeType: string } | null,
    outfitImage: { data: string; mimeType: string } | null,
    selectedModel: ImageModel
): Promise<string[]> {
    const ai = getGenAIClient();
    const initialModel = faceImage || outfitImage ? 'gemini-2.5-flash-image' : selectedModel;

    try {
        if (initialModel === 'imagen-4.0-generate-001') {
            return await generateWithImagen(ai, prompt, aspectRatio);
        } else {
            return await generateWithFlashImage(ai, prompt, faceImage, outfitImage);
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const isRateLimitError = errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('429');
        const canFallback = initialModel === 'imagen-4.0-generate-001' && !faceImage && !outfitImage;

        if (isRateLimitError && canFallback) {
            console.warn("Rate limit hit for Imagen 4. Automatically falling back to Gemini Flash Image.");
            try {
                return await generateWithFlashImage(ai, prompt, null, null);
            } catch (fallbackError) {
                console.error("Fallback image generation also failed:", fallbackError);
                throw new Error("Image generation failed on both primary and fallback models. Please try again later.");
            }
        }
        
        console.error(`Error generating images with ${initialModel}:`, error);
        throw new Error(errorMessage);
    }
}

export async function* generateVideo(prompt: string) {
    const ai = getGenAIClient();
    
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
        }
    });

    while (!operation.done) {
        yield { status: 'generating' };
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    
    if (operation.error) {
        throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
        throw new Error("Video generation completed, but no video URI was found.");
    }
    
    const videoUrlWithKey = `${videoUri}&key=${process.env.API_KEY}`;

    const response = await fetch(videoUrlWithKey);
    if (!response.ok) {
        throw new Error("Failed to fetch the generated video file.");
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    yield { status: 'success', url: objectUrl };
}
