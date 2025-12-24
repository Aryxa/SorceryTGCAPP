import * as FileSystem from 'expo-file-system';

const CARDS_DIRECTORY = FileSystem.documentDirectory + 'cards/';
const BASE_URL = 'https://card.cards.army/';

export const ensureCardDirectoryExists = async () => {
    const dirInfo = await FileSystem.getInfoAsync(CARDS_DIRECTORY);
    if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(CARDS_DIRECTORY, { intermediates: true });
    }
};

export const getCardFiles = async () => {
    try {
        await ensureCardDirectoryExists();
        return await FileSystem.readDirectoryAsync(CARDS_DIRECTORY);
    } catch (error) {
        console.error("Error reading card directory:", error);
        return [];
    }
};

export const getCardImagePath = (slug) => {
    return CARDS_DIRECTORY + slug + '.webp';
};

export const downloadCardImage = async (slug) => {
    const fileUri = getCardImagePath(slug);
    const downloadUrl = BASE_URL + slug + '.webp';

    try {
        const downloadRes = await FileSystem.downloadAsync(downloadUrl, fileUri);
        return downloadRes.status === 200;
    } catch (error) {
        console.error(`Error downloading ${slug}:`, error);
        return false;
    }
};

export const areAssetsDownloaded = async (totalExpected) => {
    const files = await getCardFiles();
    // A simple check: if we have roughly the right number of files. 
    // The totalExpected passed in should be the count of unique slugs.
    return files.length >= totalExpected * 0.95; // Allow for a few failures
};
