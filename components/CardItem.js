import { View, Image, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import Colors from '../constants/Colors';
import { Link } from 'expo-router';

import CardImages from '../assets/images/cards';

const ASPECT_RATIO = 1.4;

export default function CardItem({ card }) {
    // Logic to determine image
    // The JSON structure is card -> sets[] -> variants[]
    // We want to prioritize:
    // 1. Beta Set, Standard Finish
    // 2. Alpha Set, Standard Finish
    // 3. Any Standard Finish
    // 4. First available

    const getBestVariantSlug = (card) => {
        if (!card.sets) return null;

        let bestSlug = null;
        let alphaStandard = null;
        let anyStandard = null;
        let firstAvailable = null;

        for (const set of card.sets) {
            for (const variant of set.variants) {
                if (!firstAvailable) firstAvailable = variant.slug;

                const isStandard = variant.finish === 'Standard';
                const isBeta = set.name === 'Beta';
                const isAlpha = set.name === 'Alpha';

                if (isStandard) {
                    if (!anyStandard) anyStandard = variant.slug;
                    if (isAlpha) alphaStandard = variant.slug;
                    if (isBeta) return variant.slug; // Found our gold standard (Beta Standard)
                }
            }
        }

        return bestSlug || alphaStandard || anyStandard || firstAvailable;
    };

    const slug = getBestVariantSlug(card);
    const webpKey = slug ? `${slug}.webp` : null;
    const pngKey = slug ? `${slug}.png` : null;

    // Prioritize WebP, fallback to PNG, then fallback to Remote
    let imageSource = (webpKey && CardImages[webpKey])
        ? CardImages[webpKey]
        : (pngKey ? CardImages[pngKey] : null);

    if (!imageSource && card) {
        // Fallback to remote if local is missing
        // Check if it's a known token
        const normalizedName = card.name.toLowerCase().replace(/ /g, '_');
        // Handle plural/singular edge case for "Foot Soldiers" -> "foot_soldier"
        // This is a simple specific fix, ideally we'd have a better map
        const tokenName = normalizedName === 'foot_soldiers' ? 'foot_soldier' : normalizedName;

        const isToken = require('../assets/data/tokens.json').includes(tokenName);

        if (isToken) {
            imageSource = { uri: `https://card.cards.army/tokens/${tokenName}.png` };
        } else if (slug) {
            // Use PNG as requested by user for the web fallback
            imageSource = { uri: `https://card.cards.army/cards/${slug}.png` };
        }
    }

    return (
        <Link href={`/card/${encodeURIComponent(card.name)}`} asChild>
            <TouchableOpacity style={styles.container}>
                {imageSource ? (
                    <Image
                        source={imageSource}
                        style={styles.image}
                        resizeMode="contain"
                    />
                ) : (
                    <View style={styles.placeholder}>
                        <Text style={styles.placeholderText}>{card.name}</Text>
                    </View>
                )}
            </TouchableOpacity>
        </Link>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // Removed fixed width - relying on parent FlatList column width
        aspectRatio: 1 / ASPECT_RATIO,
        padding: 4,
        margin: 2, // Add margin to prevent cards from touching edge to edge perfectly
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 6, // Slight corner radius for better look
    },
    placeholder: {
        width: '100%',
        height: '100%',
        backgroundColor: Colors.surface,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 4,
    },
    placeholderText: {
        color: Colors.text,
        fontSize: 10,
        textAlign: 'center',
    },
});
