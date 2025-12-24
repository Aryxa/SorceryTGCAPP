import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import PlayerTracker from '../components/PlayerTracker';
import DiceRoller from '../components/DiceRoller';

const INITIAL_STATE = {
    life: 20,
    mana: 0,
    thresholds: {
        earth: 0,
        fire: 0,
        water: 0,
        air: 0
    }
};

export default function PlayScreen() {
    const [p1, setP1] = useState({ ...INITIAL_STATE });
    const [p2, setP2] = useState({ ...INITIAL_STATE });
    const [diceVisible, setDiceVisible] = useState(false);

    const updateP1 = (field, value) => {
        setP1(prev => ({ ...prev, [field]: value }));
    };

    const updateP2 = (field, value) => {
        setP2(prev => ({ ...prev, [field]: value }));
    };

    const confirmReset = () => {
        Alert.alert(
            "Reset Game?",
            "Start a new match? All counters will be reset.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reset",
                    style: "destructive",
                    onPress: () => {
                        setP1({ ...INITIAL_STATE });
                        setP2({ ...INITIAL_STATE });
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            {/* Player 2 (Top, Rotated) */}
            <View style={styles.p2Container}>
                <PlayerTracker
                    player={p2}
                    onUpdate={updateP2}
                    rotated={true}
                />
            </View>

            {/* Center Tools */}
            <View style={styles.centerBar}>
                <TouchableOpacity style={styles.toolBtn} onPress={confirmReset} onLongPress={confirmReset}>
                    <Ionicons name="refresh" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.diceBtn} onPress={() => setDiceVisible(true)}>
                    <Ionicons name="cube-outline" size={32} color="#000" />
                </TouchableOpacity>

                <View style={{ width: 40 }} /> {/* Spacer for balance */}
            </View>

            {/* Player 1 (Bottom, Normal) */}
            <View style={styles.p1Container}>
                <PlayerTracker
                    player={p1}
                    onUpdate={updateP1}
                    rotated={false}
                />
            </View>

            <DiceRoller
                visible={diceVisible}
                onClose={() => setDiceVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    p2Container: {
        flex: 1,
        transform: [{ rotate: '180deg' }],
        overflow: 'hidden', // Ensure no bleeding edges during rotation
    },
    p1Container: {
        flex: 1,
    },
    centerBar: {
        height: 60,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        zIndex: 10,
    },
    diceBtn: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
        top: 0, // center in bar
    },
    toolBtn: {
        padding: 10,
    }
});
