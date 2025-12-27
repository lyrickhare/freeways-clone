"use client";

import { useEffect, useRef } from "react";
import { GameEngine } from "./GameEngine";

export default function GameCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        // Initialize Game Engine
        engineRef.current = new GameEngine(canvasRef.current);
        engineRef.current.start();

        // Handle resize
        const resizeCanvas = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        };

        // Initial size
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        return () => {
            engineRef.current?.stop();
            window.removeEventListener("resize", resizeCanvas);
        };
    }, []);

    // Event handlers calling engine methods
    const handleMouseDown = (e: React.MouseEvent) => {
        engineRef.current?.handleMouseDown(e.nativeEvent);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        engineRef.current?.handleMouseMove(e.nativeEvent);
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        engineRef.current?.handleMouseUp(e.nativeEvent);
    };

    return (
        <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp} // Stop dragging if left canvas
            className="block w-full h-full cursor-crosshair"
        />
    );
}
