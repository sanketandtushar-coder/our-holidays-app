// Ready-made things for the shared lists. Someone picks the ones they want; nothing is added by itself.
// They are saved in English, and shown in the reader's language as long as nobody changes the words.
export const LISTS = { pack: 'To bring', baby: 'For the baby', do: 'To do' };
export const READY = {
  pack: ['Sunscreen', 'Sun hats and sunglasses', 'Swimwear', 'Beach towels', 'Mosquito repellent', 'First aid kit', 'Medicines each of us takes', 'Phone chargers', 'Power bank', 'Water bottles', 'Snacks for the journey', 'Slippers for the beach', 'Speaker', 'Playing cards', 'Umbrella for shade'],
  baby: ['Nappies', 'Swim nappies', 'Wet wipes', 'Changing mat', 'Milk and bottles', 'Baby food and spoons', 'Sunscreen made for babies', 'Sun hat for the baby', 'Mosquito net for the cot', 'Light blanket', 'Spare clothes', 'Favourite toy', 'Pram or carrier', 'Medicines the doctor advised', 'Travel cot'],
  do: ['Book the rooms', 'Book the tickets', 'Ask the hotel for a cot', 'Book the airport car', 'Tell everyone the meeting time', 'Take out some cash', 'Check everyone has their ID', 'Ask someone to look after the house'],
};
export const isReady = title => Object.values(READY).some(l => l.includes(title));
