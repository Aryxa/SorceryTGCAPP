import React from 'react';
import Svg, { Path, Polygon, Line } from 'react-native-svg';

export default function ElementIcon({ element, size = 40, color }) {
    // ViewBox 0 0 100 100
    // Triangle calculations:
    // Center: 50, 50
    // Up Triangle: Top(50, 10), BottomLeft(10, 90), BottomRight(90, 90)
    // Down Triangle: TopLeft(10, 10), TopRight(90, 10), Bottom(50, 90)
    // Bar: Line from (15, 35) to (85, 35) for inverted, or (15, 65) to (85, 65)?

    // Precise Geometry
    // ViewBox: 0 0 100 100
    // Stroke Width: 8
    // Triangle Side Length: ~80
    // Center X: 50
    // Triangle Up: Top(50, 15), BottomLeft(10, 85), BottomRight(90, 85)
    // Triangle Down: TopLeft(10, 15), TopRight(90, 15), Bottom(50, 85)
    // Bar Logic: Y=40 for Up (Air), Y=60 for Down (Earth)? Or exactly centered?
    // User ref: "extends beyond slanted edges"

    const strokeWidth = 8;
    const barStrokeWidth = 8;

    // Points for Filled + Stroked Triangle
    // Up: 50,15 -> 10,85 -> 90,85
    const pointsUp = "50,15 10,85 90,85";
    // Down: 10,15 -> 90,15 -> 50,85
    const pointsDown = "10,15 90,15 50,85";

    const renderShape = () => {
        switch (element) {
            case 'fire':
                return (
                    <Polygon
                        points={pointsUp}
                        fill="none"
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                    />
                );
            case 'water':
                return (
                    <Polygon
                        points={pointsDown}
                        fill="none"
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                    />
                );
            case 'air':
                return (
                    <>
                        <Polygon
                            points={pointsUp}
                            fill="none"
                            stroke={color}
                            strokeWidth={strokeWidth}
                            strokeLinejoin="round"
                        />
                        {/* Bar at ~35% height from bottom. Base Y=85. 
                            Triangle Height = 70. 35% is ~25px.
                            Bar Y = 85 - 25 = 60.
                            Extends beyond edges.
                        */}
                        <Line
                            x1="5" y1="60"
                            x2="95" y2="60"
                            stroke={color}
                            strokeWidth={barStrokeWidth}
                            strokeLinecap="round"
                        />
                    </>
                );
            case 'earth':
                return (
                    <>
                        <Polygon
                            points={pointsDown}
                            fill="none"
                            stroke={color}
                            strokeWidth={strokeWidth}
                            strokeLinejoin="round"
                        />
                        {/* Bar at ~35% height from top? No, 1/3 from top edge (which is y=15).
                            Wait, Earth is Down pointing. Top edge is flat.
                            Bar is usually near the top (base) for Earth? 
                            Browser Agent said "one-third to halfway down from the flat top edge".
                            Triangle Height = 70. Top Y=15.
                            Bar Y = 15 + (70 * 0.35) = ~40.
                            Let's try Y=38 again.
                        */}
                        <Line
                            x1="5" y1="38"
                            x2="95" y2="38"
                            stroke={color}
                            strokeWidth={barStrokeWidth}
                            strokeLinecap="round"
                        />
                    </>
                );
            default:
                return null;
        }
    };

    // Wait, "bar" usually means "cut out" or "strike through". 
    // In Sorcery, Air is Upward Triangle with a line through it.
    // Earth is Downward Triangle with a line through it.
    // Let's use `stroke` for the bar instead of a separate shape if we want it to look like a symbol, 
    // OR just draw a line on top. 
    // Actually, usually these elemental symbols are glyphs. 
    // Let's stick to simple Polygon + Line for now, maybe set Line stroke color to 'rgba(0,0,0,0.5)' or just 'black'/bg color to simulate cutout.
    // Better: Render the bar as a separate path with the BACKGROUND color to simulate a cutout? 
    // No, user said "vector shapes".
    // I will use a Line on top with a distinct color (or 'white' if on dark bg, or 'black' if on light).
    // Given the icons are colored (Red, Blue, etc), a black or white bar is best.
    // Let's try stroke="rgba(0,0,0,0.4)" for a subtle "cut" effect.

    return (
        <Svg width={size} height={size} viewBox="0 0 100 100">
            {renderShape()}
        </Svg>
    );
}
