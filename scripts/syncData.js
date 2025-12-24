const https = require('https');
const fs = require('fs');
const path = require('path');

const API_URL = 'https://api.sorcerytcg.com/api/cards';
const OUTPUT_FILE = path.join(__dirname, '../assets/data/cards.json');

console.log(`Fetching data from ${API_URL}...`);

https.get(API_URL, (res) => {
    if (res.statusCode !== 200) {
        console.error(`Request Failed. Status Code: ${res.statusCode}`);
        res.resume();
        return;
    }

    res.setEncoding('utf8');
    let rawData = '';

    res.on('data', (chunk) => {
        rawData += chunk;
        process.stdout.write('.'); // Progress indicator
    });

    res.on('end', () => {
        console.log('\nDownload complete. Parsing...');
        try {
            const parsedData = JSON.parse(rawData);
            console.log(`Successfully parsed ${parsedData.length} cards.`);

            // Format JSON for readability
            fs.writeFileSync(OUTPUT_FILE, JSON.stringify(parsedData, null, 4));
            console.log(`Updated ${OUTPUT_FILE}`);
        } catch (e) {
            console.error('Error parsing JSON:', e.message);
        }
    });

}).on('error', (e) => {
    console.error(`Got error: ${e.message}`);
});
