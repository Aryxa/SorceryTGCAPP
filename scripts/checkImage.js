const https = require('https');

const slugs = [
    'art-foot_soldiers-bt-s', // Foot Soldiers
    'alp-foot_soldier_1-bt-s', // Foot Soldier 1
    'alp-apprentice_wizard-b-s' // Apprentice Wizard (Control)
];

slugs.forEach(slug => {
    const url = `https://card.cards.army/${slug}.webp`;
    https.get(url, (res) => {
        console.log(`${slug}: ${res.statusCode}`);
    }).on('error', (e) => {
        console.error(`${slug}: Error ${e.message}`);
    });
});
