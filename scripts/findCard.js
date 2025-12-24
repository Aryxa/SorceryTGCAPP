const fs = require('fs');
const path = require('path');

const cardsPath = path.join(__dirname, '../assets/data/cards.json');
const rawData = fs.readFileSync(cardsPath, 'utf8');
const cards = JSON.parse(rawData);

const searchTerm = 'Foot'; // Or 'Soldier' 

const found = cards.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

console.log(`Found ${found.length} cards matching "${searchTerm}":`);
found.forEach(c => {
    console.log(`\nName: ${c.name}`);
    if (c.sets) {
        c.sets.forEach(s => {
            console.log(` Set: ${s.name}`);
            if (s.variants) {
                s.variants.forEach(v => console.log(`  - Slug: ${v.slug}`));
            }
        });
    }
});
