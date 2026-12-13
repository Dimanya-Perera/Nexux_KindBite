export const previewMeals = [
  {
    id: 'rice-curry', minutes: 8, address: 'Horton Place, Colombo 07', dropoff: 'Dehiwala, Sri Lanka', instructions: 'Collect 15 labelled packs at the café’s side entrance.',
    name: 'Rice & Curry Packs', image: require('../features/home/assets/rice-curry.png'), quantity: '15 packs',
    donor: 'Colombo 7 Café', neighbourhood: ' · Colombo 07', distance: '1.4 km',
    destination: 'Dehiwala Elders’ Home', hours: 3, prepared: '2:00 PM', collectBy: '7:00 PM', foodType: 'Prepared meals', date: '21 Nov 2026', status: 'Delivered',
  },
  {
    id: 'vegetable-meal', minutes: 7, address: 'Colombo 07', dropoff: 'Cinnamon Gardens, Colombo 07', instructions: 'Collect 2 servings from Greenwood Kitchen.',
    name: 'Home-Cooked Vegetable Meal', image: require('../features/home/assets/vegetable-meal.png'), quantity: '2 servings',
    donor: 'Greenwood Kitchen', neighbourhood: '', distance: '1.2 km',
    destination: 'Cinnamon Gardens', hours: 4, prepared: '1:30 PM', collectBy: '8:00 PM', foodType: 'Home-cooked Vegetarian', date: '18 Nov 2026', status: 'Collected',
  },
] as const;

export type PreviewMeal = (typeof previewMeals)[number];
export type MealId = PreviewMeal['id'];

export function getPreviewMeal(id?: string) {
  return previewMeals.find((meal) => meal.id === id) ?? previewMeals[1];
}
