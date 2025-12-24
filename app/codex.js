import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import keywordsData from '../assets/data/keywords.json';

const CodexItem = ({ item }) => (
    <View style={styles.itemContainer}>
        <Text style={styles.term}>{item.term}</Text>
        <Text style={styles.definition}>{item.definition}</Text>
    </View>
);

export default function CodexScreen() {
    const [search, setSearch] = useState('');

    const filteredData = useMemo(() => {
        const lowerSearch = search.toLowerCase();

        // Filter
        const filtered = keywordsData.filter(item =>
            item.term.toLowerCase().includes(lowerSearch) ||
            item.definition.toLowerCase().includes(lowerSearch)
        );

        // Sort Alphabetically
        return filtered.sort((a, b) => a.term.localeCompare(b.term));
    }, [search]);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>


            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={Colors.primary} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search keywords..."
                    placeholderTextColor={Colors.textSecondary}
                    value={search}
                    onChangeText={setSearch}
                />
                {search.length > 0 && (
                    <TouchableOpacity onPress={() => setSearch('')}>
                        <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={filteredData}
                renderItem={({ item }) => <CodexItem item={item} />}
                keyExtractor={(item) => item.term}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No entries found.</Text>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        margin: 16,
        paddingHorizontal: 10,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: Colors.border,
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
    listContent: {
        padding: 16,
        paddingTop: 0,
    },
    itemContainer: {
        marginBottom: 16,
        backgroundColor: 'rgba(20, 20, 20, 0.6)',
        padding: 16,
        borderRadius: 8,
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    term: {
        fontSize: 18,
        fontFamily: 'Cinzel_700Bold',
        color: Colors.primary,
        marginBottom: 8,
    },
    definition: {
        fontSize: 15,
        color: Colors.text,
        lineHeight: 22,
    },
    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        marginTop: 40,
        fontSize: 16,
        fontStyle: 'italic',
    },
});
