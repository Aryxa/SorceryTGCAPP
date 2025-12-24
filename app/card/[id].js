import { useLocalSearchParams, Stack } from 'expo-router';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, useWindowDimensions, Modal, Pressable } from 'react-native';
import { useState, useMemo } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import cardsData from '../../assets/data/cards.json';
import CardImages from '../../assets/images/cards';
import ParallaxCard from '../../components/ParallaxCard';
import ParsedText from '../../components/ParsedText';

export default function CardDetailScreen() {
    const { id } = useLocalSearchParams();
    const { width, height } = useWindowDimensions();
    const cardName = decodeURIComponent(id);
    const [selectedKeyword, setSelectedKeyword] = useState(null);

    const card = useMemo(() => {
        return cardsData.find(c => c.name === cardName);
    }, [cardName]);

    // Flatten all variants into a single list
    const allVariants = useMemo(() => {
        if (!card || !card.sets) return [];
        const variants = [];
        card.sets.forEach(set => {
            set.variants.forEach(variant => {
                variants.push({
                    ...variant,
                    setName: set.name,
                    setMetadata: set.metadata
                });
            });
        });
        return variants;
    }, [card]);

    const [selectedVariant, setSelectedVariant] = useState(allVariants[0]);

    // Update selected variant when card changes
    useMemo(() => {
        if (allVariants.length > 0) {
            setSelectedVariant(allVariants[0]);
        }
    }, [allVariants]);

    if (!card) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Card not found: {cardName}</Text>
            </View>
        );
    }

    // Calculate dimensions
    // Max width: 90% of screen width
    // Max height: 60% of screen height (leave room for details)
    // Aspect Ratio: 1.4 (Height / Width)
    const MAX_WIDTH = width * 0.9;
    const MAX_HEIGHT = height * 0.55;
    const ASPECT_RATIO = 1.4;

    let cardWidth = MAX_WIDTH;
    let cardHeight = cardWidth * ASPECT_RATIO;

    // If height exceeds limits, scale down by height
    if (cardHeight > MAX_HEIGHT) {
        cardHeight = MAX_HEIGHT;
        cardWidth = cardHeight / ASPECT_RATIO;
    }

    // Fallback if no variants (shouldn't happen based on data)
    const currentVariant = selectedVariant || {};
    const slug = currentVariant.slug;
    const webpKey = slug ? `${slug}.webp` : null;
    const pngKey = slug ? `${slug}.png` : null;

    // Prioritize WebP key in map
    let imageSource = (webpKey && CardImages[webpKey])
        ? CardImages[webpKey]
        : (pngKey ? CardImages[pngKey] : null);

    if (!imageSource && card) {
        // Fallback to remote if local is missing
        const normalizedName = card.name.toLowerCase().replace(/ /g, '_');
        // Handle plural/singular edge case
        const tokenName = normalizedName === 'foot_soldiers' ? 'foot_soldier' : normalizedName;

        // We need to require tokens.json here or import it at top. 
        // Using require inline to match the previous pattern or I can add import top.
        // Let's assume I add the import at the top for cleaner code, but for this tool I'll use require since I can't easily edit top of file without offsets.
        // Actually, I can just require it.
        const tokens = require('../../assets/data/tokens.json');
        const isToken = tokens.includes(tokenName);

        if (isToken) {
            imageSource = { uri: `https://card.cards.army/tokens/${tokenName}.png` };
        } else if (slug) {
            imageSource = { uri: `https://card.cards.army/cards/${slug}.png` };
        }
    }

    // Determine stats to display (prefer variant specific, fallback to card/guardian)
    const guardian = card.guardian || {};

    const handleKeywordPress = (keywordData) => {
        if (keywordData) {
            setSelectedKeyword(keywordData);
        }
    };

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                {/* ... header stack ... */}
                <Stack.Screen options={{
                    title: card.name,
                    headerTitleAlign: 'center',
                    headerTitleStyle: {
                        fontFamily: 'Cinzel_700Bold',
                        fontSize: 24,
                        color: Colors.primary,
                    },
                    headerTintColor: Colors.primary,
                    headerStyle: { backgroundColor: Colors.background }
                }} />

                {/* Main Image with Parallax & Foil Effect */}
                <View style={styles.imageContainer}>
                    {imageSource ? (
                        <ParallaxCard
                            imageSource={imageSource}
                            isFoil={currentVariant.finish?.includes('Foil')}
                            style={{
                                width: cardWidth,
                                height: cardHeight,
                                borderRadius: 18,
                                shadowColor: "#000",
                                shadowOffset: {
                                    width: 0,
                                    height: 10,
                                },
                                shadowOpacity: 0.5,
                                shadowRadius: 10,
                                elevation: 15,
                            }}
                        />
                    ) : (
                        <View style={[styles.placeholder, { width: cardWidth, height: cardHeight }]}>
                            <Text style={styles.placeholderText}>{card.name}</Text>
                        </View>
                    )}
                </View>
                {/* ... existing code ... */}

                {/* Variant Selector */}
                <View style={styles.variantSelectorContainer}>
                    <Text style={styles.sectionTitle}>Printings</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.variantList}>
                        {allVariants.map((variant, index) => {
                            const vSlug = variant.slug;
                            const vWebpKey = vSlug ? `${vSlug}.webp` : null;
                            const vPngKey = vSlug ? `${vSlug}.png` : null;
                            const vSource = (vWebpKey && CardImages[vWebpKey])
                                ? CardImages[vWebpKey]
                                : (vPngKey ? CardImages[vPngKey] : null);
                            const isSelected = selectedVariant === variant;

                            return (
                                <TouchableOpacity
                                    key={index}
                                    style={[styles.variantThumb, isSelected && styles.variantThumbSelected]}
                                    onPress={() => setSelectedVariant(variant)}
                                >
                                    {vSource && <Image source={vSource} style={styles.thumbImage} resizeMode="cover" />}
                                    <Text style={styles.variantLabel}>
                                        {variant.setName}
                                    </Text>
                                    <Text style={styles.variantSubLabel}>
                                        {variant.finish}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Details */}
                <View style={styles.detailsContainer}>

                    <Text style={styles.typeText}>
                        {guardian.rarity} {guardian.type} - {card.subTypes}
                    </Text>

                    <View style={styles.divider} />

                    {/* Rules Text with Interactive Keywords */}
                    <ParsedText
                        style={styles.rulesText}
                        text={currentVariant.typeText || guardian.rulesText || ''}
                        onKeywordPress={handleKeywordPress}
                    />

                    {guardian.rulesText && currentVariant.typeText && currentVariant.typeText !== guardian.rulesText && (
                        <ParsedText
                            style={styles.rulesText}
                            text={guardian.rulesText || ''}
                            onKeywordPress={handleKeywordPress}
                        />
                    )}

                    {currentVariant.flavorText ? (
                        <Text style={styles.flavorText}>{currentVariant.flavorText}</Text>
                    ) : null}

                    <View style={styles.divider} />

                    <Text style={styles.artistText}>Artist: {currentVariant.artist}</Text>
                </View>
            </ScrollView>

            {/* Keyword Definition Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={!!selectedKeyword}
                onRequestClose={() => setSelectedKeyword(null)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setSelectedKeyword(null)}>
                    <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{selectedKeyword?.term}</Text>
                            <TouchableOpacity onPress={() => setSelectedKeyword(null)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalBody}>
                            <Text style={styles.modalDefinition}>
                                {selectedKeyword?.definition}
                            </Text>
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        paddingBottom: 40,
    },
    errorText: {
        color: 'red',
        fontSize: 18,
        textAlign: 'center',
        marginTop: 50,
        fontFamily: 'Cinzel_400Regular',
    },
    imageContainer: {
        alignItems: 'center',
        marginTop: 20,
    },
    placeholder: {
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 18,
    },
    placeholderText: {
        color: '#fff',
        fontFamily: 'Cinzel_400Regular',
    },
    variantSelectorContainer: {
        marginTop: 20,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        color: Colors.primary,
        fontSize: 20,
        fontFamily: 'Cinzel_700Bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    variantList: {
        flexDirection: 'row',
    },
    variantThumb: {
        marginRight: 12,
        alignItems: 'center',
        opacity: 0.6,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    variantThumbSelected: {
        opacity: 1,
        borderColor: Colors.primary,
        borderRadius: 4,
    },
    thumbImage: {
        width: 60,
        height: 84,
        borderRadius: 4,
    },
    variantLabel: {
        color: Colors.text,
        fontSize: 10,
        marginTop: 4,
        fontFamily: 'Cinzel_400Regular',
    },
    variantSubLabel: {
        color: Colors.textSecondary,
        fontSize: 9,
        fontFamily: 'Cinzel_400Regular',
    },
    detailsContainer: {
        padding: 20,
    },
    typeText: {
        color: Colors.text,
        fontSize: 18,
        fontFamily: 'Cinzel_400Regular',
        textAlign: 'center',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.primary, // Gold divider
        opacity: 0.3,
        marginVertical: 16,
    },
    rulesText: {
        color: Colors.text,
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 12,
    },
    flavorText: {
        color: Colors.textSecondary,
        fontSize: 14,
        fontStyle: 'italic',
        marginBottom: 12,
        fontFamily: 'Cinzel_400Regular',
    },
    artistText: {
        color: Colors.primary,
        fontSize: 12,
        textAlign: 'right',
        fontFamily: 'Cinzel_400Regular',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.primary,
        width: '100%',
        maxHeight: '60%',
        maxWidth: 400,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    modalTitle: {
        color: Colors.primary,
        fontSize: 20,
        fontFamily: 'Cinzel_700Bold',
    },
    modalBody: {
        padding: 20,
    },
    modalDefinition: {
        color: Colors.text,
        fontSize: 16,
        lineHeight: 24,
        fontFamily: 'Cinzel_400Regular',
    },
});
