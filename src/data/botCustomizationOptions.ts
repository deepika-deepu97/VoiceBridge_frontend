import {
  BotAccessoryId,
  BotCustomization,
  BotCustomizationCategory,
  BotCustomizationRepository,
  BotEyewearId,
  BotHeadwearId,
  BotOutfitId,
  BotSkinId,
} from '../types/botCustomization';

export const BOT_CUSTOMIZATION_STORAGE_KEY = 'voicebridge_bot_customization_v1';

export const DEFAULT_BOT_CUSTOMIZATION: BotCustomization = {
  skinColor: 'pearl-white',
  outfit: 'none',
  eyewear: 'none',
  headwear: 'none',
  accessories: [],
};

export interface SkinColorOption {
  id: BotSkinId;
  label: string;
  subtitle: string;
  bodyHex: string;
  trimHex: string;
  chestHex: string;
  swatchGradient: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
}

export const SKIN_COLOR_OPTIONS: SkinColorOption[] = [
  {
    id: 'pearl-white',
    label: 'Pearl White',
    subtitle: 'Original lavender pearl finish',
    bodyHex: '#f7f4ff',
    trimHex: '#bdaeff',
    chestHex: '#9ebcff',
    swatchGradient: 'linear-gradient(135deg, #ffffff 0%, #ede9fe 60%, #c4b5fd 100%)',
    metalness: 0.04,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  {
    id: 'lavender',
    label: 'Lavender',
    subtitle: 'Soft pastel violet sheen',
    bodyHex: '#d9ccff',
    trimHex: '#9f87ff',
    chestHex: '#b4a5ff',
    swatchGradient: 'linear-gradient(135deg, #ede9fe 0%, #c4b5fd 60%, #8b5cf6 100%)',
    metalness: 0.08,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  {
    id: 'baby-pink',
    label: 'Baby Pink',
    subtitle: 'Warm glossy blush shell',
    bodyHex: '#ffd1e6',
    trimHex: '#f48fb1',
    chestHex: '#f9a8d4',
    swatchGradient: 'linear-gradient(135deg, #fce7f3 0%, #f9a8d4 65%, #f472b6 100%)',
    metalness: 0.06,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  {
    id: 'sky-blue',
    label: 'Sky Blue',
    subtitle: 'Crisp glacier sky finish',
    bodyHex: '#c6e6ff',
    trimHex: '#60a5fa',
    chestHex: '#7dd3fc',
    swatchGradient: 'linear-gradient(135deg, #e0f2fe 0%, #7dd3fc 60%, #38bdf8 100%)',
    metalness: 0.08,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  {
    id: 'mint-green',
    label: 'Mint Green',
    subtitle: 'Fresh seafoam ceramic',
    bodyHex: '#c4f5e3',
    trimHex: '#5eead4',
    chestHex: '#6ee7b7',
    swatchGradient: 'linear-gradient(135deg, #d1fae5 0%, #6ee7b7 60%, #34d399 100%)',
    metalness: 0.06,
    roughness: 0.15,
    clearcoat: 1.0,
  },
  {
    id: 'rose-gold',
    label: 'Rose Gold',
    subtitle: 'Warm metallic satin copper',
    bodyHex: '#f0c4b8',
    trimHex: '#d98a7c',
    chestHex: '#e7a498',
    swatchGradient: 'linear-gradient(135deg, #fce7df 0%, #e5a99c 55%, #b97568 100%)',
    metalness: 0.42,
    roughness: 0.18,
    clearcoat: 0.92,
  },
  {
    id: 'silver',
    label: 'Silver',
    subtitle: 'Brushed titanium alloy',
    bodyHex: '#dbe3f0',
    trimHex: '#94a3b8',
    chestHex: '#b6c4da',
    swatchGradient: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 55%, #64748b 100%)',
    metalness: 0.56,
    roughness: 0.18,
    clearcoat: 0.9,
  },
  {
    id: 'midnight-black',
    label: 'Midnight Black',
    subtitle: 'Glossy obsidian stealth coat',
    bodyHex: '#1f2538',
    trimHex: '#6366f1',
    chestHex: '#333d5c',
    swatchGradient: 'linear-gradient(135deg, #334155 0%, #1e293b 55%, #090d1a 100%)',
    metalness: 0.28,
    roughness: 0.14,
    clearcoat: 1.0,
  },
  {
    id: 'pastel-yellow',
    label: 'Pastel Yellow',
    subtitle: 'Sunny buttercream gloss',
    bodyHex: '#fef0a8',
    trimHex: '#fbbf24',
    chestHex: '#fde047',
    swatchGradient: 'linear-gradient(135deg, #fef9c3 0%, #fde047 65%, #f59e0b 100%)',
    metalness: 0.05,
    roughness: 0.15,
    clearcoat: 1.0,
  },
];

export interface OutfitOption {
  id: BotOutfitId;
  label: string;
  description: string;
  primaryColor: string;
  accentColor: string;
}

export const OUTFIT_OPTIONS: OutfitOption[] = [
  {
    id: 'none',
    label: 'Original Shell',
    description: 'Clean glossy robot body',
    primaryColor: '#f7f4ff',
    accentColor: '#9ebcff',
  },
  {
    id: 'hoodie',
    label: 'Cute Hoodie',
    description: 'Soft lavender pullover & hood',
    primaryColor: '#7c6cf0',
    accentColor: '#38bdf8',
  },
  {
    id: 'sweatshirt',
    label: 'Oversized Sweatshirt',
    description: 'Cozy mint crewneck & sleeves',
    primaryColor: '#34b89c',
    accentColor: '#e2e8f0',
  },
  {
    id: 'formal-suit',
    label: 'Formal Suit',
    description: 'Tailored navy blazer & shirt',
    primaryColor: '#17203d',
    accentColor: '#f8fafc',
  },
  {
    id: 'tshirt',
    label: 'Casual T-shirt',
    description: 'Everyday slate tee with emblem',
    primaryColor: '#2563eb',
    accentColor: '#67e8f9',
  },
  {
    id: 'winter-jacket',
    label: 'Winter Jacket',
    description: 'Quilted puffer & plush collar',
    primaryColor: '#e11d48',
    accentColor: '#f8fafc',
  },
  {
    id: 'space-suit',
    label: 'Space Explorer Suit',
    description: 'EVA flight armor & orange trim',
    primaryColor: '#f1f5f9',
    accentColor: '#f97316',
  },
  {
    id: 'school-uniform',
    label: 'School Uniform',
    description: 'Preppy cardigan & crest trim',
    primaryColor: '#312e81',
    accentColor: '#f59e0b',
  },
  {
    id: 'cyber-outfit',
    label: 'Futuristic Cyber Outfit',
    description: 'Carbon plates & cyan piping',
    primaryColor: '#111827',
    accentColor: '#22d3ee',
  },
];

export interface EyewearOption {
  id: BotEyewearId;
  label: string;
  description: string;
  frameColor: string;
  lensColor: string;
}

export const EYEWEAR_OPTIONS: EyewearOption[] = [
  {
    id: 'none',
    label: 'None',
    description: 'Clear visor display',
    frameColor: '#475569',
    lensColor: '#0f172a',
  },
  {
    id: 'round-glasses',
    label: 'Round Glasses',
    description: 'Classic silver-gold round rims',
    frameColor: '#cbd5e1',
    lensColor: '#bae6fd',
  },
  {
    id: 'cool-sunglasses',
    label: 'Cool Sunglasses',
    description: 'Sleek tinted dark shades',
    frameColor: '#1e293b',
    lensColor: '#020617',
  },
  {
    id: 'futuristic-goggles',
    label: 'Futuristic Blue Goggles',
    description: 'Glowing cyan tech optics',
    frameColor: '#6366f1',
    lensColor: '#22d3ee',
  },
  {
    id: 'pink-glasses',
    label: 'Pink Glasses',
    description: 'Cute pastel rose frames',
    frameColor: '#f472b6',
    lensColor: '#fbcfe8',
  },
  {
    id: 'transparent-glasses',
    label: 'Transparent Glasses',
    description: 'Frosted crystal frames',
    frameColor: '#e2e8f0',
    lensColor: '#f8fafc',
  },
  {
    id: 'cyber-visor',
    label: 'Cyber Visor',
    description: 'Wrap-around HUD shield',
    frameColor: '#8b5cf6',
    lensColor: '#38bdf8',
  },
];

export interface HeadwearOption {
  id: BotHeadwearId;
  label: string;
  description: string;
  primaryColor: string;
  accentColor: string;
}

export const HEADWEAR_OPTIONS: HeadwearOption[] = [
  {
    id: 'none',
    label: 'None',
    description: 'Bare rounded head',
    primaryColor: '#475569',
    accentColor: '#94a3b8',
  },
  {
    id: 'baseball-cap',
    label: 'Baseball Cap',
    description: 'Sporty curved cap & brim',
    primaryColor: '#4f46e5',
    accentColor: '#38bdf8',
  },
  {
    id: 'beanie',
    label: 'Cute Beanie',
    description: 'Cozy knit hat with pom-pom',
    primaryColor: '#a855f7',
    accentColor: '#e9d5ff',
  },
  {
    id: 'bucket-hat',
    label: 'Bucket Hat',
    description: 'Relaxed wide-brim street hat',
    primaryColor: '#0ea5e9',
    accentColor: '#e0f2fe',
  },
  {
    id: 'graduation-cap',
    label: 'Graduation Cap',
    description: 'Mortarboard with gold tassel',
    primaryColor: '#1e293b',
    accentColor: '#facc15',
  },
  {
    id: 'party-hat',
    label: 'Party Hat',
    description: 'Festive cone & fluffy pom',
    primaryColor: '#ec4899',
    accentColor: '#fde047',
  },
  {
    id: 'winter-cap',
    label: 'Winter Cap',
    description: 'Warm ear-flap trapper hat',
    primaryColor: '#0f766e',
    accentColor: '#f1f5f9',
  },
  {
    id: 'space-helmet',
    label: 'Space Helmet',
    description: 'Clear orbital bubble dome',
    primaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
  },
];

export interface AccessoryOption {
  id: BotAccessoryId;
  label: string;
  description: string;
  primaryColor: string;
  accentColor: string;
}

export const ACCESSORY_OPTIONS: AccessoryOption[] = [
  {
    id: 'headphones',
    label: 'Headphones',
    description: 'Cushioned studio ear cups',
    primaryColor: '#8b5cf6',
    accentColor: '#22d3ee',
  },
  {
    id: 'bow-tie',
    label: 'Bow Tie',
    description: 'Cute ribbon collar bow',
    primaryColor: '#f43f5e',
    accentColor: '#fda4af',
  },
  {
    id: 'backpack',
    label: 'Small Backpack',
    description: 'Compact mini gear pack',
    primaryColor: '#3b82f6',
    accentColor: '#67e8f9',
  },
  {
    id: 'neck-scarf',
    label: 'Neck Scarf',
    description: 'Cozy knitted winter wrap',
    primaryColor: '#06b6d4',
    accentColor: '#cffafe',
  },
  {
    id: 'chest-badge',
    label: 'Chest Badge',
    description: 'Golden companion star pin',
    primaryColor: '#fbbf24',
    accentColor: '#fef08a',
  },
  {
    id: 'wrist-accessories',
    label: 'Wrist Accessories',
    description: 'Glowing smart wrist bands',
    primaryColor: '#6366f1',
    accentColor: '#38bdf8',
  },
];

export const CUSTOMIZATION_CATEGORIES: {
  id: BotCustomizationCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'skin', label: 'Skin', shortLabel: 'Skin' },
  { id: 'eyewear', label: 'Goggles', shortLabel: 'Goggles' },
  { id: 'outfit', label: 'Clothes', shortLabel: 'Clothes' },
  { id: 'headwear', label: 'Caps', shortLabel: 'Caps' },
  { id: 'accessories', label: 'Accessories', shortLabel: 'Accessories' },
];

export function sanitizeBotCustomization(raw: unknown): BotCustomization {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_BOT_CUSTOMIZATION };
  }
  const obj = raw as Partial<BotCustomization>;
  const validSkin = SKIN_COLOR_OPTIONS.some((s) => s.id === obj.skinColor)
    ? (obj.skinColor as BotSkinId)
    : DEFAULT_BOT_CUSTOMIZATION.skinColor;
  const validOutfit = OUTFIT_OPTIONS.some((o) => o.id === obj.outfit)
    ? (obj.outfit as BotOutfitId)
    : DEFAULT_BOT_CUSTOMIZATION.outfit;
  const validEyewear = EYEWEAR_OPTIONS.some((e) => e.id === obj.eyewear)
    ? (obj.eyewear as BotEyewearId)
    : DEFAULT_BOT_CUSTOMIZATION.eyewear;
  const validHeadwear = HEADWEAR_OPTIONS.some((h) => h.id === obj.headwear)
    ? (obj.headwear as BotHeadwearId)
    : DEFAULT_BOT_CUSTOMIZATION.headwear;
  const validAccessories = Array.isArray(obj.accessories)
    ? Array.from(
        new Set(
          obj.accessories.filter((a): a is BotAccessoryId =>
            ACCESSORY_OPTIONS.some((opt) => opt.id === a)
          )
        )
      )
    : [];

  return {
    skinColor: validSkin,
    outfit: validOutfit,
    eyewear: validEyewear,
    headwear: validHeadwear,
    accessories: validAccessories,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
  };
}

/**
 * LocalStorage-backed repository prepared with a clean async/sync boundary
 * so a backend database service can replace it without changing UI callers.
 */
export const localBotCustomizationRepository: BotCustomizationRepository = {
  load: (userId?: string) => {
    try {
      const scopedKey = userId
        ? `${BOT_CUSTOMIZATION_STORAGE_KEY}_${userId}`
        : BOT_CUSTOMIZATION_STORAGE_KEY;
      const raw = localStorage.getItem(scopedKey) ?? localStorage.getItem(BOT_CUSTOMIZATION_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_BOT_CUSTOMIZATION };
      return sanitizeBotCustomization(JSON.parse(raw));
    } catch {
      return { ...DEFAULT_BOT_CUSTOMIZATION };
    }
  },
  save: (customization: BotCustomization, userId?: string) => {
    const clean = {
      ...sanitizeBotCustomization(customization),
      updatedAt: new Date().toISOString(),
    };
    try {
      const json = JSON.stringify(clean);
      localStorage.setItem(BOT_CUSTOMIZATION_STORAGE_KEY, json);
      if (userId) {
        localStorage.setItem(`${BOT_CUSTOMIZATION_STORAGE_KEY}_${userId}`, json);
      }
    } catch {
      // Ignore quota errors in restricted environments
    }
    return clean;
  },
  reset: (userId?: string) => {
    const clean = {
      ...DEFAULT_BOT_CUSTOMIZATION,
      updatedAt: new Date().toISOString(),
    };
    try {
      const json = JSON.stringify(clean);
      localStorage.setItem(BOT_CUSTOMIZATION_STORAGE_KEY, json);
      if (userId) {
        localStorage.setItem(`${BOT_CUSTOMIZATION_STORAGE_KEY}_${userId}`, json);
      }
    } catch {
      // Ignore storage errors
    }
    return clean;
  },
};
