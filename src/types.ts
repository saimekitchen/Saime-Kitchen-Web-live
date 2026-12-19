export type Language = 'en' | 'vi';

export type ActivePage = 'food' | 'cocktail' | 'articles' | 'experience';

export interface ExperienceReview {
  id: string;
  author: string;
  location?: string;
  rating: number;
  date: string;
  text: string;
  avatar?: string;
}

export interface ExperienceItem {
  id: string;
  number: string;
  airbnbId: string;
  airbnbUrl: string;
  title: string;
  titleVi: string;
  subtitle: string;
  subtitleVi: string;
  price: string;
  priceVi: string;
  priceValue: number;
  priceUnit: string;
  priceUnitVi: string;
  duration?: string;
  durationVi?: string;
  languages: string;
  languagesVi: string;
  host?: string;
  location: string;
  locationVi: string;
  description: string;
  descriptionVi: string;
  highlights: string[];
  highlightsVi: string[];
  included: string[];
  includedVi: string[];
  rating?: string;
  reviewCount?: number;
  initialReviews?: ExperienceReview[];
  image: string;
  imageAlt: string;
  imageAltVi: string;
}

export type FoodCategory = 'starter' | 'main' | 'dessert' | 'addon';

export type CocktailRegion = 'north' | 'central' | 'south';

export interface FoodItem {
  id: string;
  name: string;
  nameVi?: string;
  category: 'starter' | 'main' | 'dessert' | 'addon';
  price: string;
  tagline: string;
  taglineVi?: string;
  description: string;
  descriptionVi?: string;
  ingredients: string[];
  ingredientsVi?: string[];
  dietary: string[];
  temperature: 'Cold' | 'Warm' | 'Crispy' | 'Chilled';
  primaryImage: string;
  detailImages: string[];
  aspectRatio: 'portrait' | 'landscape' | 'square' | 'wide';
  colorPalette: string[];
  funFact?: string;
  funFactVi?: string;
  pairing: {
    cocktailId: string;
    cocktailName: string;
    cocktailNameVi?: string;
    notes: string;
    notesVi?: string;
  };
}

export interface CocktailItem {
  id: string;
  name: string;
  nameVi?: string;
  category: 'north' | 'central' | 'south';
  region?: 'north' | 'central' | 'south';
  price: string;
  tagline: string;
  taglineVi?: string;
  description: string;
  descriptionVi?: string;
  glassware: string;
  abv: string;
  flavorNodes: string[];
  flavorNodesVi?: string[];
  ingredients: string[];
  ingredientsVi?: string[];
  primaryImage: string;
  detailImages: string[];
  aspectRatio: 'portrait' | 'landscape' | 'square' | 'wide';
  colorPalette: string[];
  funFact?: string;
  funFactVi?: string;
  pairing: {
    foodId: string;
    foodName: string;
    foodNameVi?: string;
    notes: string;
    notesVi?: string;
  };
}
