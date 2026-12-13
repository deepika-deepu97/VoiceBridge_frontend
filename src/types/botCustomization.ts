export type BotSkinId =
  | 'pearl-white'
  | 'lavender'
  | 'baby-pink'
  | 'sky-blue'
  | 'mint-green'
  | 'rose-gold'
  | 'silver'
  | 'midnight-black'
  | 'pastel-yellow';

export type BotOutfitId =
  | 'none'
  | 'hoodie'
  | 'sweatshirt'
  | 'formal-suit'
  | 'tshirt'
  | 'winter-jacket'
  | 'space-suit'
  | 'school-uniform'
  | 'cyber-outfit';

export type BotEyewearId =
  | 'none'
  | 'round-glasses'
  | 'cool-sunglasses'
  | 'futuristic-goggles'
  | 'pink-glasses'
  | 'transparent-glasses'
  | 'cyber-visor';

export type BotHeadwearId =
  | 'none'
  | 'baseball-cap'
  | 'beanie'
  | 'bucket-hat'
  | 'graduation-cap'
  | 'party-hat'
  | 'winter-cap'
  | 'space-helmet';

export type BotAccessoryId =
  | 'headphones'
  | 'bow-tie'
  | 'backpack'
  | 'neck-scarf'
  | 'chest-badge'
  | 'wrist-accessories';

export type BotCustomizationCategory =
  | 'skin'
  | 'outfit'
  | 'eyewear'
  | 'headwear'
  | 'accessories';

export interface BotCustomization {
  skinColor: BotSkinId;
  outfit: BotOutfitId;
  eyewear: BotEyewearId;
  headwear: BotHeadwearId;
  accessories: BotAccessoryId[];
  updatedAt?: string;
}

export interface BotCustomizationRepository {
  load: (userId?: string) => BotCustomization;
  save: (customization: BotCustomization, userId?: string) => BotCustomization;
  reset: (userId?: string) => BotCustomization;
}
