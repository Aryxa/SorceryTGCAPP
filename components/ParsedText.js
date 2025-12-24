import React, { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';
import keywordsData from '../assets/data/keywords.json';

export default function ParsedText({ text, style, onKeywordPress }) {
    // 1. Prepare keywords regex
    const { regex, keywordMap } = useMemo(() => {
        // Create a flat list of all terms (main terms + aliases)
        // mapped to their primary keyword data
        const map = {};
        const allTerms = [];

        keywordsData.forEach(k => {
            if (!k.term) return;

            // Add main term
            const termLower = k.term.toLowerCase();
            map[termLower] = k;
            allTerms.push(k.term);

            // Add aliases if present
            if (k.aliases && Array.isArray(k.aliases)) {
                k.aliases.forEach(alias => {
                    if (alias) {
                        map[alias.toLowerCase()] = k; // Map alias to parent keyword
                        allTerms.push(alias);
                    }
                });
            }
        });

        // Filter out empty terms and sort by length (descending) to match longest first
        // This ensures "Carrying Units" matches before "Carrying" if both existed, or similar overlaps
        const sortedTerms = allTerms
            .filter(t => t && t.trim().length > 0)
            .sort((a, b) => b.length - a.length);

        // Escape regex characters helper
        const escapeRegExp = (string) => {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        };

        const patterns = sortedTerms.map(t => escapeRegExp(t));

        // Construct regex: case-insensitive, global
        // We use \b boundary to avoid partial word matches
        const patternString = `\\b(${patterns.join('|')})\\b`;

        return {
            regex: new RegExp(patternString, 'gi'),
            keywordMap: map
        };
    }, []);

    // 2. Parse text
    const parts = useMemo(() => {
        if (!text) return [];

        const matches = [];
        let match;

        // Find all matches
        while ((match = regex.exec(text)) !== null) {
            matches.push({
                start: match.index,
                end: match.index + match[0].length,
                text: match[0],
            });
        }

        if (matches.length === 0) {
            return [<Text key="full" style={style}>{text}</Text>];
        }

        const components = [];
        let lastIndex = 0;

        matches.forEach((m, i) => {
            // Push preceding text
            if (m.start > lastIndex) {
                components.push(
                    <Text key={`text-${i}`} style={style}>
                        {text.substring(lastIndex, m.start)}
                    </Text>
                );
            }

            // Push keyword
            components.push(
                <Text
                    key={`keyword-${i}`}
                    style={[style, styles.keyword]}
                    onPress={() => onKeywordPress(keywordMap[m.text.toLowerCase()])}
                >
                    {m.text}
                </Text>
            );

            lastIndex = m.end;
        });

        // Push remaining text
        if (lastIndex < text.length) {
            components.push(
                <Text key="text-end" style={style}>
                    {text.substring(lastIndex)}
                </Text>
            );
        }

        return components;

    }, [text, regex, keywordMap, style, onKeywordPress]);

    return (
        <Text style={style}>
            {parts}
        </Text>
    );
}

const styles = StyleSheet.create({
    keyword: {
        fontWeight: 'bold',
        color: Colors.primary,
        textDecorationLine: 'underline',
    }
});
