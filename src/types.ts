export interface Ingredient {
  amount: number;
  unit: string;
  item: string;
}

export interface Recipe {
  id?: string;
  title: string;
  author: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  tags: string[];
  ingredients: Ingredient[];
  steps: string[];
  imageUrl?: string;
}

export interface UserPreference {
  id?: string;
  userId: string;
  allergies: string[];
  diets: string[];
}

export interface PantryItem {
  id?: string;
  userId: string;
  item: string;
  amount: number;
  unit: string;
}

export interface Rating {
  id?: string;
  userId: string;
  recipeId: string;
  score: number;
  notes: string;
}

export interface ShoppingItem {
  id?: string;
  userId: string;
  item: string;
  amount: number;
  unit: string;
  checked: boolean;
}
