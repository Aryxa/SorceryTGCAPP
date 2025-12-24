import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function DiceRoller({ visible, onClose }) {
    const [lastRoll, setLastRoll] = useState(null);
    const [rollType, setRollType] = useState(null);
    const [isRolling, setIsRolling] = useState(false);
    const [displayValue, setDisplayValue] = useState("?");

    const roll = (sides) => {
        setRollType(`D${sides}`);
        setIsRolling(true);
        setLastRoll(null);

        // Simple 2D "animation"
        let count = 0;
        const interval = setInterval(() => {
            setDisplayValue(Math.floor(Math.random() * sides) + 1);
            count++;
            if (count > 10) {
                clearInterval(interval);
                const result = Math.floor(Math.random() * sides) + 1;
                setLastRoll(result);
                setDisplayValue(result);
                setIsRolling(false);
            }
        }, 50);
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <View style={styles.content} onStartShouldSetResponder={() => true}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Dice Roller</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={Colors.text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.rollArea}>
                        {rollType ? (
                            <View style={styles.resultContainer}>
                                <Text style={styles.rollLabel}>{rollType}</Text>
                                <View style={[styles.dieBox, rollType === 'D20' && styles.d20]}>
                                    <Text style={[styles.rollValue, isRolling && styles.rollingText]}>
                                        {displayValue}
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            <Text style={styles.prompt}>Select a die to roll</Text>
                        )}
                    </View>

                    <View style={styles.controls}>
                        <TouchableOpacity style={styles.dieBtn} onPress={() => roll(6)} disabled={isRolling}>
                            <View style={[styles.dieIcon, { borderRadius: 4, opacity: isRolling ? 0.5 : 1 }]}>
                                <Text style={styles.dieText}>D6</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.dieBtn} onPress={() => roll(20)} disabled={isRolling}>
                            <View style={[styles.dieIcon, { borderRadius: 15, opacity: isRolling ? 0.5 : 1 }]}>
                                <Text style={styles.dieText}>D20</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        width: 320,
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.primary,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontFamily: 'Cinzel_700Bold',
        fontSize: 20,
        color: Colors.primary,
    },
    rollArea: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    prompt: {
        color: Colors.textSecondary,
        fontFamily: 'Cinzel_400Regular',
    },
    resultContainer: {
        alignItems: 'center',
    },
    dieBox: {
        width: 100,
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        borderRadius: 16,
        marginTop: 10,
        shadowColor: 'black',
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    d20: {
        borderRadius: 50,
        backgroundColor: '#4B0082',
    },
    rollLabel: {
        color: Colors.textSecondary,
        fontSize: 16,
        marginBottom: 5,
        fontFamily: 'Cinzel_700Bold',
    },
    rollValue: {
        fontSize: 48,
        fontFamily: 'Cinzel_700Bold',
        color: '#fff',
    },
    rollingText: {
        opacity: 0.7,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    dieBtn: {
        alignItems: 'center',
    },
    dieIcon: {
        width: 60,
        height: 60,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
    },
    dieText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 16,
    }
});
