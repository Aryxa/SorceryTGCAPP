
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import ElementIcon from './ElementIcon';

const ELEMENT_CONFIG = {
    earth: { color: '#8B4513' }, // Mountain/Earth
    fire: { color: '#FF4500' },
    water: { color: '#1E90FF' },
    air: { color: '#A0B0E0' }
};

export default function PlayerTracker({ player, onUpdate }) {

    const handleStatChange = (stat, delta) => {
        if (stat === 'life') {
            const newValue = Math.max(0, Math.min(20, player[stat] + delta));
            onUpdate(stat, newValue);
        } else {
            onUpdate(stat, player[stat] + delta);
        }
    };

    const handleThresholdChange = (element, delta) => {
        onUpdate('thresholds', {
            ...player.thresholds,
            [element]: Math.max(0, player.thresholds[element] + delta)
        });
    };

    return (
        <View style={styles.container}>

            {/* Row 1: Mana (Furthest from center) */}
            <View style={styles.manaRow}>
                <View style={styles.manaCounter}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => handleStatChange('mana', -1)}>
                        <MaterialCommunityIcons name="minus" size={24} color={Colors.textSecondary} />
                    </TouchableOpacity>
                    <View style={styles.textContainer}>
                        <Text style={styles.manaValue}>{player.mana}</Text>
                        <Text style={styles.label}>MANA</Text>
                    </View>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => handleStatChange('mana', 1)}>
                        <MaterialCommunityIcons name="plus" size={24} color={Colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Row 2: Thresholds (Horizontal Row) */}
            <View style={styles.thresholdsRow}>
                {Object.entries(ELEMENT_CONFIG).map(([element, config]) => (
                    <View key={element} style={styles.tItem}>
                        <View style={styles.tHeader}>
                            <TouchableOpacity onPress={() => handleThresholdChange(element, -1)}>
                                <MaterialCommunityIcons name="minus" size={16} color={Colors.textSecondary} />
                            </TouchableOpacity>
                            <Text style={styles.tValue}>{player.thresholds[element]}</Text>
                            <TouchableOpacity onPress={() => handleThresholdChange(element, 1)}>
                                <MaterialCommunityIcons name="plus" size={16} color={Colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.iconContainer}>
                            <ElementIcon
                                element={element}
                                color={config.color}
                                size={40}
                            />
                        </View>
                    </View>
                ))}
            </View>

            {/* Row 3: Life (Closest to Center) */}
            <View style={styles.lifeRow}>
                <TouchableOpacity style={styles.lifeBtn} onPress={() => handleStatChange('life', -1)} onLongPress={() => handleStatChange('life', -5)}>
                    <MaterialCommunityIcons name="minus" size={32} color={Colors.textSecondary} />
                </TouchableOpacity>

                <View style={styles.lifeDisplay}>
                    <Text style={styles.lifeValue}>{player.life}</Text>
                </View>

                <TouchableOpacity style={styles.lifeBtn} onPress={() => handleStatChange('life', 1)} onLongPress={() => handleStatChange('life', 5)}>
                    <MaterialCommunityIcons name="plus" size={32} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between', // Distribute rows
        padding: 5,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },

    // Row 1: Mana
    manaRow: {
        flex: 0.2, // 20% height
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    manaCounter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    textContainer: {
        alignItems: 'center',
    },
    manaValue: {
        fontFamily: 'Cinzel_700Bold',
        fontSize: 32,
        color: Colors.text,
    },
    label: {
        fontFamily: 'Cinzel_400Regular',
        fontSize: 10,
        color: Colors.textSecondary,
    },
    iconBtn: {
        padding: 8,
    },

    // Row 2: Thresholds
    thresholdsRow: {
        flex: 0.35, // 35% height
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginVertical: 5,
    },
    tItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 2,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 8,
        paddingVertical: 5,
    },
    tHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 15,
        width: '100%',
        marginBottom: 5,
    },
    tValue: {
        fontFamily: 'Cinzel_700Bold',
        fontSize: 24,
        color: '#fff',
    },
    iconContainer: {
        marginTop: 5,
    },

    // Row 3: Life (Center)
    lifeRow: {
        flex: 0.45, // 45% height
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 30,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        paddingTop: 10,
    },
    lifeDisplay: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    lifeValue: {
        fontFamily: 'Cinzel_700Bold',
        fontSize: 80,
        color: '#fff',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    lifeBtn: {
        padding: 15,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 25,
    }
});
