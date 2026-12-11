import { createContext, useContext } from 'react';

export const missions = [
  {
    id: 'rice-curry', minutes: 8, address: 'Horton Place, Colombo 07', dropoff: 'Dehiwala, Sri Lanka', instructions: 'Collect 15 labelled packs at the café’s side entrance.',
    name: 'Rice & Curry Packs', image: require('../home/assets/rice-curry.png'), quantity: '15 packs',
    donor: 'Colombo 7 Café', neighbourhood: ' · Colombo 07', distance: '1.4 km',
    destination: 'Dehiwala Elders’ Home', hours: 3, date: '21 Nov 2026', status: 'Delivered',
  },
  {
    id: 'vegetable-meal', minutes: 7, address: 'Colombo 07', dropoff: 'Cinnamon Gardens, Colombo 07', instructions: 'Collect 2 servings from Greenwood Kitchen.',
    name: 'Home-Cooked Vegetable Meal', image: require('../home/assets/vegetable-meal.png'), quantity: '2 servings',
    donor: 'Greenwood Kitchen', neighbourhood: '', distance: '1.2 km',
    destination: 'Cinnamon Gardens', hours: 4, date: '18 Nov 2026', status: 'Collected',
  },
] as const;

export type Mission = (typeof missions)[number];
export const MissionContext = createContext<Mission>(missions[0]);
export const useMission = () => useContext(MissionContext);

export const missionRunKey = (id: string) => 'kindbite.volunteer.run.v1.' + id;
