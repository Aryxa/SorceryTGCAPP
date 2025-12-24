const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, '../assets/images/cards');
// LIMIT removed for full run

async function compressImages() {
    try {
        const files = fs.readdirSync(directory).filter(file => file.endsWith('.png'));

        console.log(`Found ${files.length} PNG images to compress.`);

        let count = 0;
        for (const file of files) {
            // Processing all files

            const inputPath = path.join(directory, file);
            const outputFilename = file.replace('.png', '.webp');
            const outputPath = path.join(directory, outputFilename);

            // Skip if already exists (optional, but good for retries)
            if (fs.existsSync(outputPath)) {
                console.log(`Skipping ${file}, ${outputFilename} already exists.`);
                // Ensure original is deleted if optimized version exists
                try {
                    fs.unlinkSync(inputPath);
                } catch (e) {
                    // ignore if already deleted
                }
                continue;
            }

            console.log(`[${count + 1}/${files.length}] Compressing: ${file} -> ${outputFilename}`);

            await sharp(inputPath)
                .resize(600) // Resize to 600px width, auto height maintains aspect ratio
                .webp({ quality: 75 }) // Convert to WebP with 75% quality
                .toFile(outputPath);

            // Delete original PNG to save space
            fs.unlinkSync(inputPath);

            count++;
        }

        console.log(`\nSuccess! Compressed and replaced ${count} images.`);
        console.log('Run "node scripts/generateImageMap.js" to update the app.');

    } catch (error) {
        console.error('Error compressing images:', error);
    }
}

compressImages();
