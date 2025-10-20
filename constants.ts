import { Style, Asset, CategorizedStyles, CategorizedAssets, ImageModel } from './types';

export const CATEGORIZED_FASHION_STYLES: CategorizedStyles[] = [
  {
    category: '🧢 Casual & Street',
    styles: [
      { name: 'Streetwear', description: 'Urban modern outfit inspired by hip-hop and skate culture; features hoodies, graphic tees, sneakers, and relaxed silhouettes.' },
      { name: 'Casual Chic', description: 'Simple but refined daily wear; clean shirts, chinos, loafers or minimalist sneakers for an effortlessly stylish look.' },
      { name: 'Smart Casual', description: 'Mix of casual and business; combines blazers, shirts, chinos, and elegant shoes, perfect for social gatherings.' },
      { name: 'Athleisure', description: 'A fusion of athletic and leisure wear; sportswear mixed with casual street pieces, designed for comfort and movement.' },
      { name: 'Techwear', description: 'Futuristic, functional clothing with water-resistant fabrics, zippers, straps, and multiple pockets; mostly in black or grey tones.' },
      { name: 'Skater Style', description: 'Relaxed fit with oversized tees, hoodies, cargo pants, Vans sneakers, and a laid-back youthful vibe.' },
    ]
  },
  {
    category: '👔 Formal & Business',
    styles: [
      { name: 'Classic', description: 'Timeless and sophisticated menswear; tailored suits, crisp shirts, and leather shoes with neutral tones.' },
      { name: 'Business Formal', description: 'Elegant and professional; three-piece suits, tie, polished shoes, and a sharp confident silhouette.' },
      { name: 'Business Casual', description: 'Semi-formal attire; blazers and shirts with chinos or dress pants, without the need for a full suit.' },
      { name: 'Preppy', description: 'Inspired by Ivy League aesthetics; polo shirts, v-neck sweaters, khakis, and boat shoes with neat layering.' },
      { name: 'Dandy', description: 'Charming and flamboyant gentleman style; velvet blazers, scarves, gloves, and fine tailored details.' },
    ]
  },
  {
    category: '🎨 Artistic & Creative',
    styles: [
      { name: 'Minimalist', description: 'Clean and simple design; neutral colors like black, white, beige, and focus on silhouette and quality fabrics.' },
      { name: 'Avant-Garde', description: 'Experimental and bold fashion that challenges norms; asymmetrical shapes, artistic layering, and innovative materials.' },
      { name: 'Bohemian', description: 'Relaxed and artistic with natural fabrics, earth tones, floral patterns, and layered accessories.' },
      { name: 'Artsy', description: 'Creative and colorful; expressive prints, artistic patterns, and unconventional combinations.' },
      { name: 'E-boy / E-girl', description: 'Internet-inspired Gen Z aesthetic; dark tones, chain accessories, striped shirts, layered streetwear.' },
    ]
  },
  {
    category: '🧷 Rebellious & Subculture',
    styles: [
      { name: 'Punk Rock', description: 'Edgy and rebellious; leather jackets, ripped jeans, boots, studs, and band t-shirts.' },
      { name: 'Grunge', description: '90s rock-inspired; flannel shirts, distressed jeans, oversized sweaters, and worn boots.' },
      { name: 'Gothic', description: 'Dark and dramatic; black clothing, corsets, metal accessories, and heavy boots with mysterious vibes.' },
      { name: 'Y2K Revival', description: '2000s-inspired; shiny fabrics, tight tops, low-rise jeans, and metallic accessories.' },
    ]
  },
  {
    category: '🌍 Cultural / Regional',
    styles: [
      { name: 'Japanese Street', description: 'Stylish Tokyo-inspired fashion; layered outfits, neutral tones, minimalist but bold silhouettes.' },
      { name: 'K-Fashion', description: 'Trendy Korean aesthetic; soft colors, layered outfits, oversized shirts, and pastel tones.' },
      { name: 'Vintage / Retro', description: 'Inspired by past decades like the 70s–90s; includes retro prints, corduroy, and unique cuts.' },
    ]
  },
  {
    category: '☀️ Seasonal & Thematic',
    styles: [
      { name: 'Summer Resort', description: 'Light and breezy vacation style; linen shirts, shorts, and loafers in white and beige tones.' },
      { name: 'Winter Layered', description: 'Cozy layered outfits with coats, scarves, knitwear, and boots; warm and elegant.' },
      { name: 'Festival / Coachella', description: 'Boho-meets-glam; colorful outfits, accessories, fringe jackets, and statement sunglasses.' },
    ]
  },
  {
    category: '⚙️ Functional / Utility',
    styles: [
      { name: 'Workwear', description: 'Practical clothing inspired by labor uniforms; heavy cotton fabrics, utility jackets, and boots.' },
      { name: 'Military', description: 'Structured and rugged; olive tones, cargo pants, combat boots, and tactical accessories.' },
      { name: 'Outdoor Explorer', description: 'Adventure-ready outfits; jackets, backpacks, cargo pants, and hiking shoes.' },
    ]
  }
];

export const CATEGORIZED_OUTFITS: CategorizedAssets[] = [
  {
    category: '🧢 Casual & Street',
    assets: [
      { name: 'Urban Streetwear', imageUrl: '/assets/outfits/urban-streetwear.png', description: 'a man in oversized hoodie, graphic tee, cargo pants, and sneakers, urban street style' },
      { name: 'Casual Chic', imageUrl: '/assets/outfits/casual-chic.png', description: 'a man in white shirt, beige chinos, and loafers, relaxed and clean casual look' },
      { name: 'Smart Casual', imageUrl: '/assets/outfits/smart-casual.png', description: 'a man wearing navy blazer, white shirt, and dark jeans, polished yet comfortable' },
      { name: 'Athleisure Vibe', imageUrl: '/assets/outfits/athleisure-vibe.png', description: 'a sporty man in joggers, zip jacket, and sneakers, modern sporty lifestyle' },
      { name: 'Techwear Future', imageUrl: '/assets/outfits/techwear-future.png', description: 'a futuristic outfit with black utility jacket, tactical pants, and straps' },
      { name: 'Skater Core', imageUrl: '/assets/outfits/skater-core.png', description: 'a man in oversized t-shirt, flannel shirt, wide pants, and skate shoes' },
    ]
  },
  {
    category: '👔 Formal & Business',
    assets: [
      { name: 'Classic Gentleman', imageUrl: '/assets/outfits/classic-gentleman.png', description: 'a man in tailored navy suit, crisp white shirt, and leather shoes' },
      { name: 'Executive Suit', imageUrl: '/assets/outfits/executive-suit.png', description: 'a man in a black three-piece suit with tie, formal business look' },
      { name: 'Office Smart', imageUrl: '/assets/outfits/office-smart.png', description: 'a man in blazer and dress shirt with chinos, semi-formal office outfit' },
      { name: 'Preppy Campus', imageUrl: '/assets/outfits/preppy-campus.png', description: 'a young man in polo shirt, cardigan, khaki shorts, and boat shoes' },
      { name: 'Dandy Elite', imageUrl: '/assets/outfits/dandy-elite.png', description: 'a man in velvet blazer, silk scarf, slim trousers, elegant and luxurious' },
    ]
  },
  {
    category: '🎨 Artistic & Creative',
    assets: [
      { name: 'Minimalist Tone', imageUrl: '/assets/outfits/minimalist-tone.png', description: 'a man in monochrome outfit, clean lines, neutral colors, modern minimal fashion' },
      { name: 'Avant-Garde Vision', imageUrl: '/assets/outfits/avant-garde-vision.png', description: 'a model wearing asymmetrical layered clothing, artistic and bold silhouette' },
      { name: 'Bohemian Spirit', imageUrl: '/assets/outfits/bohemian-spirit.png', description: 'a man in loose shirt, linen pants, natural fabrics, and ethnic accessories' },
      { name: 'Artsy Expression', imageUrl: '/assets/outfits/artsy-expression.png', description: 'a man in colorful printed shirt, cropped trousers, and bold creative accessories' },
      { name: 'E-boy Aesthetic', imageUrl: '/assets/outfits/e-boy-aesthetic.png', description: 'a young man in striped long-sleeve shirt, chain necklace, black pants, Gen Z vibe' },
    ]
  },
  {
    category: '🧷 Rebellious & Subculture',
    assets: [
      { name: 'Punk Rebel', imageUrl: '/assets/outfits/punk-rebel.png', description: 'a man in leather jacket, ripped jeans, band tee, and combat boots' },
      { name: 'Grunge Mood', imageUrl: '/assets/outfits/grunge-mood.png', description: 'a man in flannel shirt, distressed jeans, worn sneakers, and messy hair' },
      { name: 'Gothic Shadow', imageUrl: '/assets/outfits/gothic-shadow.png', description: 'a man dressed in black outfit with silver accessories, boots, and dark eyeliner' },
      { name: 'Y2K Flash', imageUrl: '/assets/outfits/y2k-flash.png', description: 'a man wearing shiny metallic jacket, fitted jeans, and retro sunglasses' },
    ]
  },
  {
    category: '🌍 Cultural / Regional',
    assets: [
      { name: 'Tokyo Street Layer', imageUrl: '/assets/outfits/tokyo-street-layer.png', description: 'a stylish man in layered Japanese streetwear, monochrome tones and unique cuts' },
      { name: 'K-Fashion Soft', imageUrl: '/assets/outfits/k-fashion-soft.png', description: 'a young man in oversized pastel sweater, slim trousers, Korean minimalist look' },
      { name: 'Retro Vintage', imageUrl: '/assets/outfits/retro-vintage.png', description: 'a man wearing retro-patterned shirt, corduroy pants, and round sunglasses' },
    ]
  },
  {
    category: '☀️ Seasonal & Thematic',
    assets: [
      { name: 'Summer Breeze', imageUrl: '/assets/outfits/summer-breeze.png', description: 'a man in linen shirt, beige shorts, and loafers, seaside summer vibe' },
      { name: 'Winter Layers', imageUrl: '/assets/outfits/winter-layers.png', description: 'a man in wool coat, turtleneck, scarf, and boots, cozy winter outfit' },
      { name: 'Festival Style', imageUrl: '/assets/outfits/festival-style.png', description: 'a man in colorful printed shirt, ripped shorts, layered accessories, music festival vibe' },
    ]
  },
  {
    category: '⚙️ Functional / Utility',
    assets: [
      { name: 'Workwear Utility', imageUrl: '/assets/outfits/workwear-utility.png', description: 'a man in denim jacket, carpenter pants, and boots, durable workwear style' },
      { name: 'Military Edge', imageUrl: '/assets/outfits/military-edge.png', description: 'a man in green cargo jacket, tactical pants, and combat boots' },
      { name: 'Outdoor Explorer', imageUrl: '/assets/outfits/outdoor-explorer.png', description: 'a man in windbreaker, hiking pants, backpack, and trail shoes, adventure look' },
    ]
  }
];

export const CATEGORIZED_BACKGROUNDS: CategorizedAssets[] = [
  {
    category: 'Urban & Street',
    assets: [
      { name: 'Neon Cityscape', imageUrl: '/assets/backgrounds/neon-cityscape.png', description: 'a vibrant, neon-lit futuristic city street at night' },
      { name: 'Old Town Alley', imageUrl: '/assets/backgrounds/old-town-alley.png', description: 'a narrow alley in an old European town with warm lights' },
      { name: 'Modern Rooftop', imageUrl: '/assets/backgrounds/modern-rooftop.png', description: 'a rooftop view of the modern city skyline at dusk' },
      { name: 'Graffiti Wall', imageUrl: '/assets/backgrounds/graffiti-wall.png', description: 'a colorful graffiti wall in an urban street setting' },
      { name: 'Subway Station', imageUrl: '/assets/backgrounds/subway-station.png', description: 'a stylish underground subway platform with cinematic lighting' },
    ]
  },
  {
    category: 'Nature & Outdoor',
    assets: [
      { name: 'Autumn Park', imageUrl: '/assets/backgrounds/autumn-park.png', description: 'a serene park during autumn with golden leaves on the ground' },
      { name: 'Sunny Beach', imageUrl: '/assets/backgrounds/sunny-beach.png', description: 'a bright tropical beach with clear sky and gentle waves' },
      { name: 'Mountain Trail', imageUrl: '/assets/backgrounds/mountain-trail.png', description: 'a scenic mountain trail surrounded by pine trees and mist' },
      { name: 'Flower Field', imageUrl: '/assets/backgrounds/flower-field.png', description: 'a colorful field full of blooming wildflowers' },
      { name: 'Foggy Forest', imageUrl: '/assets/backgrounds/foggy-forest.png', description: 'a mysterious foggy forest path with diffused light' },
    ]
  },
  {
    category: 'Indoor & Lifestyle',
    assets: [
      { name: 'Minimalist Studio', imageUrl: '/assets/backgrounds/minimalist-studio.png', description: 'a clean, white minimalist studio with soft, diffused lighting' },
      { name: 'Industrial Loft', imageUrl: '/assets/backgrounds/industrial-loft.png', description: 'a rustic industrial loft with exposed brick walls and large windows' },
      { name: 'Luxury Living Room', imageUrl: '/assets/backgrounds/luxury-living-room.png', description: 'a modern luxury living room with stylish furniture and ambient light' },
      { name: 'Coffee Shop', imageUrl: '/assets/backgrounds/coffee-shop.png', description: 'a cozy coffee shop interior with warm lighting and wooden decor' },
      { name: 'Art Studio', imageUrl: '/assets/backgrounds/art-studio.png', description: 'an artistic studio space with canvases and creative vibes' },
    ]
  },
  {
    category: 'Fashion & Editorial',
    assets: [
      { name: 'Runway Stage', imageUrl: '/assets/backgrounds/runway-stage.png', description: 'a high-end fashion runway with spotlights and audience' },
      { name: 'Paper Backdrop', imageUrl: '/assets/backgrounds/paper-backdrop.png', description: 'a clean studio with rolled paper backdrop for model photoshoot' },
      { name: 'Mirror Room', imageUrl: '/assets/backgrounds/mirror-room.png', description: 'a reflective mirror room with glossy floor and LED lighting' },
      { name: 'Gradient Background', imageUrl: '/assets/backgrounds/gradient-background.png', description: 'a simple gradient studio backdrop with soft light tones' },
      { name: 'Abstract Shapes', imageUrl: '/assets/backgrounds/abstract-shapes.png', description: 'a geometric abstract background with colorful 3D shapes' },
    ]
  },
  {
    category: 'Conceptual & Cinematic',
    assets: [
      { name: 'Cyberpunk Street', imageUrl: '/assets/backgrounds/cyberpunk-street.png', description: 'a futuristic cyberpunk street filled with neon lights and rain reflections' },
      { name: 'Vintage Film Scene', imageUrl: '/assets/backgrounds/vintage-film-scene.png', description: 'a retro film-inspired scene with grain and warm tones' },
      { name: 'Dreamy Haze', imageUrl: '/assets/backgrounds/dreamy-haze.png', description: 'a surreal dreamy atmosphere with soft pastel clouds' },
      { name: 'Futuristic Hall', imageUrl: '/assets/backgrounds/futuristic-hall.png', description: 'a sleek futuristic corridor with glowing light panels' },
      { name: 'Noir Lighting Room', imageUrl: '/assets/backgrounds/noir-lighting-room.png', description: 'a dark room with dramatic shadows and cinematic lighting' },
    ]
  },
  {
    category: 'Seasonal / Time-based',
    assets: [
      { name: 'Sunset Boulevard', imageUrl: '/assets/backgrounds/sunset-boulevard.png', description: 'a sunset-lit city street with orange and pink tones' },
      { name: 'Snowy Village', imageUrl: '/assets/backgrounds/snowy-village.png', description: 'a peaceful snowy village with warm glowing windows' },
      { name: 'Rainy Street', imageUrl: '/assets/backgrounds/rainy-street.png', description: 'a cinematic rainy street scene with reflections on the pavement' },
      { name: 'Golden Hour Field', imageUrl: '/assets/backgrounds/golden-hour-field.png', description: 'a glowing countryside field under the golden sunset light' },
      { name: 'Night Skyline', imageUrl: '/assets/backgrounds/night-skyline.png', description: 'a panoramic night view of a modern city skyline with bright lights' }
    ]
  }
];

export const IMAGE_MODELS: { id: ImageModel; name: string; description: string }[] = [
    { id: 'imagen-4.0-generate-001', name: 'Imagen 4', description: 'Highest quality, detailed images.' },
    { id: 'gemini-2.5-flash-image', name: 'Gemini Flash Image', description: 'Fast, versatile, supports face reference.' }
];

// Flattened arrays for easy access to the first element for default state
export const FASHION_STYLES: Style[] = CATEGORIZED_FASHION_STYLES.flatMap(cat => cat.styles);
export const OUTFITS: Asset[] = CATEGORIZED_OUTFITS.flatMap(cat => cat.assets);
export const BACKGROUNDS: Asset[] = CATEGORIZED_BACKGROUNDS.flatMap(cat => cat.assets);

export const LOADING_MESSAGES: string[] = [
    "Warming up the cameras...",
    "Styling the scene...",
    "Adjusting the lighting...",
    "Director is calling 'Action!'...",
    "Rendering the final cut...",
    "Adding cinematic effects...",
    "This is taking a bit longer than usual, but the masterpiece is almost ready...",
];