import { View, Text, StyleSheet, FlatList, TextInput, ActivityIndicator, TouchableOpacity, Modal, ScrollView, Switch, useWindowDimensions } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import Colors from '../constants/Colors';
import CardItem from '../components/CardItem';
import { SafeAreaView } from 'react-native-safe-area-context';
import cardsData from '../assets/data/cards.json';
import { Ionicons } from '@expo/vector-icons';

export default function CardListScreen() {
    const { width } = useWindowDimensions();
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [filterVisible, setFilterVisible] = useState(false);

    // Calculate dynamic columns (approx 180px min width per card)
    // Enforce minimum of 2 columns for small screens
    const numColumns = Math.max(2, Math.floor(width / 180));
    const key = `flatlist-cols-${numColumns}`; // Force re-render on col change

    // Filter & Sort State
    const initialFilters = {
        rarity: [],
        set: [],
        cost: '',
        power: '',
        sortBy: 'name', // 'name', 'cost', 'power'
        sortOrder: 'asc' // 'asc', 'desc'
    };

    const [filters, setFilters] = useState(initialFilters);

    // Temporary state for the modal
    const [tempFilters, setTempFilters] = useState(initialFilters);

    useEffect(() => {
        // Simulate loading or async processing if needed
        setLoading(false);
    }, []);

    // Helper functions to get unique options
    const uniqueRarities = useMemo(() => {
        const rarities = new Set(cardsData.map(c => c.guardian?.rarity).filter(Boolean));
        // Explicit order: Ordinary, Exceptional, Elite, Unique. Others after.
        const order = ['Ordinary', 'Exceptional', 'Elite', 'Unique'];
        return Array.from(rarities).sort((a, b) => {
            const indexA = order.indexOf(a);
            const indexB = order.indexOf(b);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.localeCompare(b);
        });
    }, []);

    const uniqueSets = useMemo(() => {
        const sets = new Set();
        cardsData.forEach(c => {
            c.sets?.forEach(s => sets.add(s.name));
        });

        // Define explicit order based on user request
        const order = ['Alpha', 'Beta', 'Arthurian Legends', 'Dragonlord', 'Gothic', 'Promotional'];

        return Array.from(sets).sort((a, b) => {
            const indexA = order.indexOf(a);
            const indexB = order.indexOf(b);
            // If both are in the list, sort by index
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            // If only A is in list, A comes first
            if (indexA !== -1) return -1;
            // If only B is in list, B comes first
            if (indexB !== -1) return 1;
            // Otherwise alphabetical
            return a.localeCompare(b);
        });
    }, []);

    const toggleFilter = (type, value) => {
        setTempFilters(prev => {
            const current = prev[type];
            if (current.includes(value)) {
                return { ...prev, [type]: current.filter(item => item !== value) };
            } else {
                return { ...prev, [type]: [...current, value] };
            }
        });
    };

    const setSortOption = (type, value) => {
        setTempFilters(prev => ({ ...prev, [type]: value }));
    };

    const applyFilters = () => {
        setFilters(tempFilters);
        setFilterVisible(false);
    };

    const clearFilters = () => {
        setTempFilters(initialFilters);
        setFilters(initialFilters);
        setFilterVisible(false);
    };

    const openFilterModal = () => {
        setTempFilters(filters);
        setFilterVisible(true);
    };

    const filteredCards = useMemo(() => {
        let result = cardsData;

        // 1. Search Filter
        if (search) {
            const lowerSearch = search.toLowerCase();
            result = result.filter(card =>
                card.name.toLowerCase().includes(lowerSearch) ||
                card.elements?.toLowerCase().includes(lowerSearch) ||
                card.guardian?.type?.toLowerCase().includes(lowerSearch) ||
                card.guardian?.rulesText?.toLowerCase().includes(lowerSearch) ||
                card.subTypes?.toLowerCase().includes(lowerSearch)
            );
        }

        // 2. Rarity Filter
        if (filters.rarity.length > 0) {
            result = result.filter(card => filters.rarity.includes(card.guardian?.rarity));
        }

        // 3. Set Filter
        if (filters.set.length > 0) {
            result = result.filter(card => card.sets?.some(s => filters.set.includes(s.name)));
        }

        // 4. Cost Filter
        if (filters.cost !== '') {
            result = result.filter(card => card.guardian?.cost === parseInt(filters.cost, 10));
        }

        // 5. Power (Attack) Filter
        if (filters.power !== '') {
            result = result.filter(card => card.guardian?.attack === parseInt(filters.power, 10));
        }

        // 6. Sorting
        result.sort((a, b) => {
            let valA, valB;

            switch (filters.sortBy) {
                case 'cost':
                    valA = a.guardian?.cost ?? 0;
                    valB = b.guardian?.cost ?? 0;
                    break;
                case 'power':
                    valA = a.guardian?.attack ?? 0;
                    valB = b.guardian?.attack ?? 0;
                    break;
                case 'name':
                default:
                    valA = a.name;
                    valB = b.name;
                    break;
            }

            if (valA < valB) return filters.sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return filters.sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [search, filters]);

    const renderItem = ({ item }) => (
        <CardItem card={item} />
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['right', 'left']}>
            <View style={styles.header}>
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color={Colors.primary} style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search cards..."
                        placeholderTextColor={Colors.textSecondary}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
                <TouchableOpacity style={styles.filterButton} onPress={openFilterModal}>
                    <Ionicons name="filter" size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            <FlatList
                key={key}
                data={filteredCards}
                renderItem={renderItem}
                keyExtractor={(item) => item.name}
                numColumns={numColumns}
                contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]} // Extra bottom padding
                columnWrapperStyle={styles.columnWrapper}
                initialNumToRender={15}
                maxToRenderPerBatch={15}
                windowSize={5}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <Text style={{ color: Colors.textSecondary, marginTop: 20 }}>No cards found</Text>
                    </View>
                }
            />

            <Modal
                animationType="slide"
                transparent={true}
                visible={filterVisible}
                onRequestClose={() => setFilterVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Filter & Sort</Text>
                            <TouchableOpacity onPress={() => setFilterVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            {/* Sorting Section */}
                            <Text style={styles.filterSectionTitle}>Sort By</Text>
                            <View style={styles.chipContainer}>
                                {['name', 'cost', 'power'].map(option => (
                                    <TouchableOpacity
                                        key={option}
                                        style={[
                                            styles.chip,
                                            tempFilters.sortBy === option && styles.chipSelected
                                        ]}
                                        onPress={() => setSortOption('sortBy', option)}
                                    >
                                        <Text style={[
                                            styles.chipText,
                                            tempFilters.sortBy === option && styles.chipTextSelected
                                        ]}>{option.charAt(0).toUpperCase() + option.slice(1)}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.filterSectionTitle}>Order</Text>
                            <View style={styles.chipContainer}>
                                {['asc', 'desc'].map(option => (
                                    <TouchableOpacity
                                        key={option}
                                        style={[
                                            styles.chip,
                                            tempFilters.sortOrder === option && styles.chipSelected
                                        ]}
                                        onPress={() => setSortOption('sortOrder', option)}
                                    >
                                        <Text style={[
                                            styles.chipText,
                                            tempFilters.sortOrder === option && styles.chipTextSelected
                                        ]}>{option === 'asc' ? 'Ascending' : 'Descending'}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.divider} />

                            {/* Rarity Section */}
                            <Text style={styles.filterSectionTitle}>Rarity</Text>
                            <View style={styles.chipContainer}>
                                {uniqueRarities.map(rarity => (
                                    <TouchableOpacity
                                        key={rarity}
                                        style={[
                                            styles.chip,
                                            tempFilters.rarity.includes(rarity) && styles.chipSelected
                                        ]}
                                        onPress={() => toggleFilter('rarity', rarity)}
                                    >
                                        <Text style={[
                                            styles.chipText,
                                            tempFilters.rarity.includes(rarity) && styles.chipTextSelected
                                        ]}>{rarity}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Set Section */}
                            <Text style={styles.filterSectionTitle}>Set</Text>
                            <View style={styles.chipContainer}>
                                {uniqueSets.map(setName => (
                                    <TouchableOpacity
                                        key={setName}
                                        style={[
                                            styles.chip,
                                            tempFilters.set.includes(setName) && styles.chipSelected
                                        ]}
                                        onPress={() => toggleFilter('set', setName)}
                                    >
                                        <Text style={[
                                            styles.chipText,
                                            tempFilters.set.includes(setName) && styles.chipTextSelected
                                        ]}>{setName}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Metrics Section */}
                            <Text style={styles.filterSectionTitle}>Metrics</Text>
                            <View style={styles.metricRow}>
                                <View style={styles.metricInputContainer}>
                                    <Text style={styles.metricLabel}>Cost</Text>
                                    <TextInput
                                        style={styles.metricInput}
                                        placeholder="#"
                                        placeholderTextColor={Colors.textSecondary}
                                        keyboardType="numeric"
                                        value={tempFilters.cost}
                                        onChangeText={(text) => setTempFilters(prev => ({ ...prev, cost: text }))}
                                    />
                                </View>
                                <View style={styles.metricInputContainer}>
                                    <Text style={styles.metricLabel}>Power</Text>
                                    <TextInput
                                        style={styles.metricInput}
                                        placeholder="#"
                                        placeholderTextColor={Colors.textSecondary}
                                        keyboardType="numeric"
                                        value={tempFilters.power}
                                        onChangeText={(text) => setTempFilters(prev => ({ ...prev, power: text }))}
                                    />
                                </View>
                            </View>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity style={[styles.modalButton, styles.clearButton]} onPress={clearFilters}>
                                <Text style={styles.clearButtonText}>Clear All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.applyButton]} onPress={applyFilters}>
                                <Text style={styles.applyButtonText}>Apply</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 4,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 10,
        marginRight: 10,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: Colors.text,
        paddingVertical: 8,
        fontFamily: 'Cinzel_400Regular',
    },
    filterButton: {
        padding: 8,
        borderWidth: 1,
        borderColor: Colors.primary,
        borderRadius: 4,
        backgroundColor: 'rgba(197, 160, 89, 0.1)',
    },
    listContent: {
        padding: 2,
    },
    columnWrapper: {
        justifyContent: 'flex-start',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '90%',
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    modalTitle: {
        fontSize: 20,
        color: Colors.primary,
        fontFamily: 'Cinzel_700Bold',
    },
    modalBody: {
        padding: 16,
    },
    filterSectionTitle: {
        fontSize: 16,
        color: Colors.text,
        fontFamily: 'Cinzel_700Bold',
        marginTop: 16,
        marginBottom: 8,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    chipSelected: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    chipText: {
        color: Colors.textSecondary,
        fontSize: 14,
    },
    chipTextSelected: {
        color: Colors.background,
        fontWeight: 'bold',
    },
    metricRow: {
        flexDirection: 'row',
        gap: 16,
    },
    metricInputContainer: {
        flex: 1,
    },
    metricLabel: {
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    metricInput: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: Colors.border,
        color: Colors.text,
        padding: 10,
        borderRadius: 4,
        textAlign: 'center',
        fontFamily: 'Cinzel_400Regular',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 16,
    },
    modalFooter: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        gap: 12,
    },
    modalButton: {
        flex: 1,
        padding: 12,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    clearButton: {
        borderWidth: 1,
        borderColor: Colors.textSecondary,
    },
    clearButtonText: {
        color: Colors.textSecondary,
        fontFamily: 'Cinzel_700Bold',
    },
    applyButton: {
        backgroundColor: Colors.primary,
    },
    applyButtonText: {
        color: Colors.background,
        fontFamily: 'Cinzel_700Bold',
    },
});
