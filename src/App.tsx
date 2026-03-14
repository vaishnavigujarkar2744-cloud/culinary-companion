/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChefHat, 
  Clock, 
  Users, 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Play, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  CheckCircle2, 
  Timer,
  Package,
  Star,
  LogOut,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User
} from 'firebase/auth';
import { db, auth } from './firebase';
import { Recipe, Ingredient, ShoppingItem, PantryItem } from './types';

// --- Sample Data ---
const SAMPLE_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Rustic Sage & Terracotta Pasta',
    author: 'Chef Maria',
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    tags: ['Italian', 'Beginner', 'Dinner'],
    ingredients: [
      { amount: 400, unit: 'g', item: 'Penne Pasta' },
      { amount: 2, unit: 'tbsp', item: 'Olive Oil' },
      { amount: 10, unit: 'leaves', item: 'Fresh Sage' },
      { amount: 1, unit: 'cup', item: 'Tomato Puree' },
      { amount: 0.5, unit: 'cup', item: 'Heavy Cream' },
      { amount: 50, unit: 'g', item: 'Parmesan Cheese' }
    ],
    steps: [
      'Boil a large pot of salted water and cook pasta until al dente.',
      'In a large skillet, heat olive oil over medium heat.',
      'Add sage leaves and fry until crispy, then remove and set aside.',
      'Pour in tomato puree and simmer for 5 minutes.',
      'Stir in heavy cream and half of the parmesan.',
      'Toss pasta with the sauce and top with crispy sage and remaining cheese.'
    ],
    imageUrl: 'https://picsum.photos/seed/pasta/800/600'
  },
  {
    id: '2',
    title: 'Garden Fresh Herb Frittata',
    author: 'Healthy Eats',
    prepTime: 10,
    cookTime: 15,
    servings: 2,
    tags: ['Breakfast', 'Easy', 'Vegetarian'],
    ingredients: [
      { amount: 6, unit: 'large', item: 'Eggs' },
      { amount: 0.25, unit: 'cup', item: 'Milk' },
      { amount: 0.5, unit: 'cup', item: 'Mixed Herbs (Parsley, Chives)' },
      { amount: 50, unit: 'g', item: 'Feta Cheese' },
      { amount: 1, unit: 'cup', item: 'Spinach' }
    ],
    steps: [
      'Preheat oven to 200°C (400°F).',
      'Whisk eggs, milk, and chopped herbs in a bowl.',
      'Sauté spinach in an oven-proof skillet until wilted.',
      'Pour egg mixture over spinach and sprinkle with feta.',
      'Bake for 10-12 minutes until set and golden.'
    ],
    imageUrl: 'https://picsum.photos/seed/frittata/800/600'
  },
  {
    id: '3',
    title: 'Mediterranean Grilled Salmon',
    author: 'Ocean Delights',
    prepTime: 10,
    cookTime: 12,
    servings: 2,
    tags: ['Seafood', 'Healthy', 'Quick'],
    ingredients: [
      { amount: 2, unit: 'fillets', item: 'Salmon' },
      { amount: 1, unit: 'tbsp', item: 'Lemon Juice' },
      { amount: 1, unit: 'tsp', item: 'Dried Oregano' },
      { amount: 1, unit: 'cup', item: 'Cherry Tomatoes' },
      { amount: 0.5, unit: 'cup', item: 'Asparagus' }
    ],
    steps: [
      'Season salmon with lemon juice, oregano, salt, and pepper.',
      'Grill salmon for 4-5 minutes per side until cooked through.',
      'Lightly grill tomatoes and asparagus alongside.',
      'Serve hot with a wedge of lemon.'
    ],
    imageUrl: 'https://picsum.photos/seed/salmon/800/600'
  },
  {
    id: '4',
    title: 'Classic Beef Bourguignon',
    author: 'French Bistro',
    prepTime: 30,
    cookTime: 120,
    servings: 6,
    tags: ['French', 'Advanced', 'Dinner'],
    ingredients: [
      { amount: 1, unit: 'kg', item: 'Beef Chuck' },
      { amount: 2, unit: 'cups', item: 'Red Wine' },
      { amount: 200, unit: 'g', item: 'Bacon' },
      { amount: 3, unit: 'large', item: 'Carrots' },
      { amount: 2, unit: 'cups', item: 'Beef Stock' }
    ],
    steps: [
      'Brown the beef in a large pot with bacon fat.',
      'Add carrots and onions, sautéing until softened.',
      'Pour in wine and stock, scraping the bottom of the pot.',
      'Simmer on low heat for 2 hours until beef is tender.'
    ],
    imageUrl: 'https://picsum.photos/seed/stew/800/600'
  },
  {
    id: '5',
    title: 'Vibrant Berry Smoothie Bowl',
    author: 'Morning Glow',
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    tags: ['Breakfast', 'Vegan', 'Healthy'],
    ingredients: [
      { amount: 1, unit: 'cup', item: 'Frozen Berries' },
      { amount: 1, unit: 'large', item: 'Banana' },
      { amount: 0.5, unit: 'cup', item: 'Almond Milk' },
      { amount: 1, unit: 'tbsp', item: 'Chia Seeds' }
    ],
    steps: [
      'Blend berries, banana, and almond milk until smooth.',
      'Pour into a bowl and top with fresh fruit and seeds.',
      'Enjoy immediately while cold.'
    ],
    imageUrl: 'https://picsum.photos/seed/smoothie/800/600'
  }
];

// --- Components ---

const Navbar = ({ user, onLogin, onLogout }: { user: User | null, onLogin: () => void, onLogout: () => void }) => (
  <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="bg-sage p-2 rounded-lg text-white">
        <ChefHat size={24} />
      </div>
      <h1 className="text-2xl font-serif font-bold text-sage">Culinary Companion</h1>
    </div>
    <div className="flex items-center gap-4">
      {user ? (
        <div className="flex items-center gap-3">
          <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-sage" />
          <button onClick={onLogout} className="text-ink hover:text-terracotta transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      ) : (
        <button onClick={onLogin} className="flex items-center gap-2 btn-primary">
          <LogIn size={18} />
          <span>Sign In</span>
        </button>
      )}
    </div>
  </nav>
);

const RecipeCard = ({ recipe, onClick }: { recipe: Recipe, onClick: () => void }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    onClick={onClick}
    className="recipe-card cursor-pointer group"
  >
    <div className="relative h-48 overflow-hidden">
      <img 
        src={recipe.imageUrl} 
        alt={recipe.title} 
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 text-xs font-medium">
        <Star size={12} className="text-yellow-500 fill-yellow-500" />
        <span>4.8</span>
      </div>
    </div>
    <div className="p-4">
      <div className="flex gap-2 mb-2">
        {recipe.tags.slice(0, 2).map(tag => (
          <span key={tag} className="text-[10px] uppercase tracking-wider font-bold text-sage bg-sage/10 px-2 py-0.5 rounded">
            {tag}
          </span>
        ))}
      </div>
      <h3 className="text-xl font-serif mb-1 group-hover:text-terracotta transition-colors">{recipe.title}</h3>
      <p className="text-sm text-ink/60 mb-4">by {recipe.author}</p>
      <div className="flex items-center justify-between text-xs text-ink/70 border-t border-black/5 pt-3">
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>{recipe.prepTime + recipe.cookTime} min</span>
        </div>
        <div className="flex items-center gap-1">
          <Users size={14} />
          <span>{recipe.servings} servings</span>
        </div>
      </div>
    </div>
  </motion.div>
);

const ActiveCookingMode = ({ recipe, onClose }: { recipe: Recipe, onClose: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [timer, setTimer] = useState<number | null>(null);

  useEffect(() => {
    let interval: any;
    if (timer !== null && timer > 0) {
      interval = setInterval(() => setTimer(t => (t !== null ? t - 1 : null)), 1000);
    } else if (timer === 0) {
      setTimer(null);
      alert('Timer finished!');
    }
    return () => clearInterval(interval);
  }, [timer]);

  const startTimer = (minutes: number) => setTimer(minutes * 60);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-warm-white flex flex-col"
    >
      <div className="p-6 flex items-center justify-between border-b border-black/5">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
            <X size={24} />
          </button>
          <h2 className="text-xl font-serif">{recipe.title}</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm font-medium text-ink/60">
            Step {currentStep + 1} of {recipe.steps.length}
          </div>
          {timer !== null && (
            <div className="bg-terracotta text-white px-4 py-1 rounded-full flex items-center gap-2 animate-pulse">
              <span className="font-mono">{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-8"
          >
            <p className="active-step">{recipe.steps[currentStep]}</p>
            
            {recipe.steps[currentStep].toLowerCase().includes('minute') && (
              <button 
                onClick={() => startTimer(10)} // Simplified for demo
                className="btn-secondary flex items-center gap-2 mx-auto"
              >
                <Timer size={20} />
                <span>Start 10m Timer</span>
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-12 flex items-center justify-between border-t border-black/5">
        <button 
          disabled={currentStep === 0}
          onClick={() => setCurrentStep(s => s - 1)}
          className="flex items-center gap-2 text-ink/40 hover:text-ink disabled:opacity-20 transition-colors"
        >
          <ChevronLeft size={32} />
          <span className="text-lg font-medium">Previous</span>
        </button>
        
        <div className="flex gap-2">
          {recipe.steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-300 ${i === currentStep ? 'w-8 bg-sage' : 'w-2 bg-black/10'}`} 
            />
          ))}
        </div>

        {currentStep === recipe.steps.length - 1 ? (
          <button 
            onClick={onClose}
            className="btn-primary flex items-center gap-2"
          >
            <CheckCircle2 size={24} />
            <span className="text-lg">Finish Cooking</span>
          </button>
        ) : (
          <button 
            onClick={() => setCurrentStep(s => s + 1)}
            className="flex items-center gap-2 text-sage hover:opacity-80 transition-opacity"
          >
            <span className="text-lg font-medium">Next Step</span>
            <ChevronRight size={32} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>(SAMPLE_RECIPES);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isCooking, setIsCooking] = useState(false);
  const [scale, setScale] = useState(1);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [pantry, setPantry] = useState<PantryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const qShopping = query(collection(db, 'shoppingList'), where('userId', '==', user.uid));
    const unsubShopping = onSnapshot(qShopping, (snap) => {
      setShoppingList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ShoppingItem)));
    });

    const qPantry = query(collection(db, 'pantry'), where('userId', '==', user.uid));
    const unsubPantry = onSnapshot(qPantry, (snap) => {
      setPantry(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as PantryItem)));
    });

    return () => {
      unsubShopping();
      unsubPantry();
    };
  }, [user]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const handleLogout = () => signOut(auth);

  const addToShoppingList = async (ingredient: Ingredient) => {
    if (!user) {
      alert('Please sign in to save your shopping list!');
      return;
    }
    try {
      await addDoc(collection(db, 'shoppingList'), {
        userId: user.uid,
        item: ingredient.item,
        amount: ingredient.amount * scale,
        unit: ingredient.unit,
        checked: false
      });
    } catch (error) {
      console.error('Error adding to shopping list', error);
    }
  };

  const toggleShoppingItem = async (item: ShoppingItem) => {
    if (!item.id) return;
    await updateDoc(doc(db, 'shoppingList', item.id), { checked: !item.checked });
  };

  const removeShoppingItem = async (id: string) => {
    await deleteDoc(doc(db, 'shoppingList', id));
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [recipes, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} onLogin={handleLogin} onLogout={handleLogout} />

      <main className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Hero Section */}
            <div className="relative h-80 rounded-3xl overflow-hidden shadow-lg group">
              <img 
                src="https://picsum.photos/seed/cooking-art/1200/600" 
                alt="Cooking Hero" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h2 className="text-5xl font-serif text-white mb-3">Master Your Kitchen</h2>
                  <p className="text-white/90 text-lg max-w-xl leading-relaxed">
                    Discover new flavors, scale recipes perfectly, and cook like a pro with your smart culinary companion.
                  </p>
                </motion.div>
              </div>
            </div>

            {/* Featured Categories */}
            <div className="space-y-4">
              <h3 className="text-2xl font-serif font-bold text-sage">Explore Categories</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Breakfast', seed: 'breakfast' },
                  { name: 'Main Course', seed: 'dinner' },
                  { name: 'Desserts', seed: 'cake' },
                  { name: 'Healthy', seed: 'salad' }
                ].map(cat => (
                  <motion.div 
                    key={cat.name}
                    whileHover={{ scale: 1.02 }}
                    className="relative h-32 rounded-2xl overflow-hidden cursor-pointer group"
                    onClick={() => setSearchQuery(cat.name)}
                  >
                    <img 
                      src={`https://picsum.photos/seed/${cat.seed}/400/300`} 
                      alt={cat.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white font-serif text-xl">{cat.name}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/30" size={20} />
              <input 
                type="text" 
                placeholder="Search recipes, ingredients, or cuisines..."
                className="w-full bg-white border border-black/5 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Recipe Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRecipes.map(recipe => (
                <div key={recipe.id}>
                  <RecipeCard 
                    recipe={recipe} 
                    onClick={() => {
                      setSelectedRecipe(recipe);
                      setScale(1);
                    }} 
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Toggle (Mobile) */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="fixed bottom-6 right-6 z-40 bg-sage text-white p-4 rounded-full shadow-lg lg:hidden"
        >
          <ShoppingCart size={24} />
        </button>

        {/* Shopping List Sidebar */}
        <aside className={`
          fixed inset-y-0 right-0 z-40 w-80 glass-panel p-6 transform transition-transform duration-300 lg:relative lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
        `}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 text-sage">
              <ShoppingCart size={20} />
              <h2 className="text-xl font-serif font-bold">Shopping List</h2>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-200px)]">
            {shoppingList.length === 0 ? (
              <div className="text-center py-12 text-ink/30 italic">
                Your list is empty. Add ingredients from recipes!
              </div>
            ) : (
              shoppingList.map(item => (
                <div key={item.id} className="flex items-center gap-3 group">
                  <button 
                    onClick={() => toggleShoppingItem(item)}
                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.checked ? 'bg-sage border-sage text-white' : 'border-black/20'}`}
                  >
                    {item.checked && <CheckCircle2 size={12} />}
                  </button>
                  <span className={`flex-1 text-sm ${item.checked ? 'line-through text-ink/30' : 'text-ink'}`}>
                    {item.amount} {item.unit} {item.item}
                  </span>
                  <button 
                    onClick={() => item.id && removeShoppingItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-terracotta transition-opacity"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          {user && (
            <div className="mt-8 pt-8 border-t border-black/5">
              <div className="flex items-center gap-2 text-sage mb-4">
                <Package size={20} />
                <h2 className="text-xl font-serif font-bold">Pantry</h2>
              </div>
              <div className="text-xs text-ink/50 italic">
                Track what you have at home to get recipe suggestions.
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && !isCooking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setSelectedRecipe(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-warm-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
              onClick={e => e.stopPropagation()}
            >
              <div className="md:w-1/2 h-64 md:h-auto overflow-hidden">
                <img 
                  src={selectedRecipe.imageUrl} 
                  alt={selectedRecipe.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="md:w-1/2 p-8 overflow-y-auto flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-3xl font-serif mb-1">{selectedRecipe.title}</h2>
                    <p className="text-ink/60">by {selectedRecipe.author}</p>
                  </div>
                  <button onClick={() => setSelectedRecipe(null)} className="p-2 hover:bg-black/5 rounded-full">
                    <X size={24} />
                  </button>
                </div>

                <div className="flex gap-6 mb-8 text-sm text-ink/70">
                  <div className="flex items-center gap-1">
                    <Clock size={16} className="text-sage" />
                    <span>{selectedRecipe.prepTime + selectedRecipe.cookTime} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users size={16} className="text-sage" />
                    <span>{selectedRecipe.servings * scale} servings</span>
                  </div>
                </div>

                {/* Scaling Controls */}
                <div className="bg-sage/5 p-4 rounded-2xl mb-8 flex items-center justify-between">
                  <span className="font-medium text-sage">Scale Recipe</span>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setScale(s => Math.max(0.5, s - 0.5))}
                      className="w-8 h-8 rounded-full bg-white border border-sage/20 flex items-center justify-center text-sage hover:bg-sage hover:text-white transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="font-bold text-lg w-8 text-center">{scale}x</span>
                    <button 
                      onClick={() => setScale(s => s + 0.5)}
                      className="w-8 h-8 rounded-full bg-white border border-sage/20 flex items-center justify-center text-sage hover:bg-sage hover:text-white transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-6 flex-1">
                  <div>
                    <h4 className="font-serif text-lg mb-3 flex items-center justify-between">
                      Ingredients
                      <span className="text-xs font-sans text-ink/40 uppercase tracking-widest">Click to add to list</span>
                    </h4>
                    <ul className="space-y-2">
                      {selectedRecipe.ingredients.map((ing, i) => (
                        <li 
                          key={i} 
                          onClick={() => addToShoppingList(ing)}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-sage/10 cursor-pointer transition-colors group"
                        >
                          <span className="text-sm">
                            <span className="font-bold text-sage">{(ing.amount * scale).toFixed(ing.amount * scale % 1 === 0 ? 0 : 1)}</span> {ing.unit} {ing.item}
                          </span>
                          <Plus size={14} className="text-sage opacity-0 group-hover:opacity-100 transition-opacity" />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-black/5 flex gap-4">
                  <button 
                    onClick={() => setIsCooking(true)}
                    className="flex-1 btn-primary flex items-center justify-center gap-2 py-4 text-lg"
                  >
                    <Play size={20} fill="currentColor" />
                    Start Cooking
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Cooking Overlay */}
      <AnimatePresence>
        {isCooking && selectedRecipe && (
          <ActiveCookingMode 
            recipe={selectedRecipe} 
            onClose={() => {
              setIsCooking(false);
              setSelectedRecipe(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
