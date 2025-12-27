import { Bezier } from "bezier-js";
import { RoadSegment, Vector2 } from "../types/Types";

// Simple ID generator
const generateId = () => Math.random().toString(36).substr(2, 9);

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private isRunning: boolean = false;
    private animationFrameId: number | null = null;

    // State
    private roads: RoadSegment[] = [];
    private mousePos: Vector2 = { x: 0, y: 0 };
    private isDragging: boolean = false;
    private dragStart: Vector2 | null = null;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const context = canvas.getContext("2d");
        if (!context) {
            throw new Error("Could not get 2D context from canvas");
        }
        this.ctx = context;

        // Bind methods
        this.loop = this.loop.bind(this);
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.loop();
    }

    stop() {
        this.isRunning = false;
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    // Input Handlers
    handleMouseDown(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.isDragging = true;
        this.dragStart = { x, y };
        this.mousePos = { x, y };
    }

    handleMouseMove(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.mousePos = { x, y };
    }

    handleMouseUp(e: MouseEvent) {
        if (this.isDragging && this.dragStart) {
            // Create the road
            const p0 = this.dragStart;
            const p3 = this.mousePos;

            // Calculate control points (heuristic: extension of tangent or just simple curve for now)
            // For a simple "freeways" style drag, we often want the curve to start tangent to previous or just straight out.
            // Since we don't have snapping logic yet fully defined with other nodes, let's use a basic heuristic:
            // P1 is 1/3 way to P3, P2 is 2/3 way to P3 but maybe with some offset if we were doing more complex logic.
            // But TDD says: "Calculate p1 and p2 automatically to create a smooth curve."
            // For now, let's just make a simple cubic bezier that looks like a line or slightly curved if we add "flow".
            // Actually, if I just click and drag, it might be a straight line unless I curve it explicitly.
            // Wait, Freeways mechanic: You click and drag to pull a road OUT. The direction you drag matters?
            // "When the user clicks and drags, render a live Cubic Bezier curve. Use p0 as the click point and p3 as the current mouse position. Calculate p1 and p2 automatically"
            // Let's implement a simple version where p1 and p2 interpolate between p0 and p3.

            // IMPROVED LOGIC based on Freeways:
            // Usually you drag *out* from a point to set the tangent. But here the prompt says "p0 as click point and p3 as current mouse position".
            // This implies we are dragging the *end* of the road.
            // To make it a curve, we usually need tangents.
            // Let's assume for this scaffolding: P1 and P2 are just 1/3 and 2/3 interpolated points for now, making it a straight line effectively,
            // UNLESS we add some random offset or utilize an existing road's tangent if we started on one.
            // Since we start from scratch, let's just do straight line capable Bezier (collinear control points).

            const dx = p3.x - p0.x;
            const dy = p3.y - p0.y;

            const p1 = { x: p0.x + dx * 0.33, y: p0.y + dy * 0.33 };
            const p2 = { x: p0.x + dx * 0.66, y: p0.y + dy * 0.66 };

            const newRoad: RoadSegment = {
                id: generateId(),
                p0,
                p1,
                p2,
                p3,
                length: 0, // We can calc this with bezier-js
                connections: { start: [], end: [] }
            };

            // Calculate length
            const b = new Bezier(p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
            newRoad.length = b.length();

            this.roads.push(newRoad);
        }
        this.isDragging = false;
        this.dragStart = null;
    }

    private loop() {
        if (!this.isRunning) return;

        this.update();
        this.render();

        this.animationFrameId = requestAnimationFrame(this.loop);
    }

    private update() {
        // Update logic (physics, etc)
    }

    private render() {
        // Clear canvas
        this.ctx.fillStyle = "#333";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw existing roads
        this.ctx.strokeStyle = "white";
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = "round";

        for (const road of this.roads) {
            this.drawBezier(road);
        }

        // Draw active road being dragged
        if (this.isDragging && this.dragStart) {
            const p0 = this.dragStart;
            const p3 = this.mousePos;

            // Same logic as creation
            const dx = p3.x - p0.x;
            const dy = p3.y - p0.y;
            const p1 = { x: p0.x + dx * 0.33, y: p0.y + dy * 0.33 };
            const p2 = { x: p0.x + dx * 0.66, y: p0.y + dy * 0.66 };

            // Draw with lower opacity or different style
            this.ctx.save();
            this.ctx.globalAlpha = 0.6;
            this.ctx.beginPath();
            this.ctx.moveTo(p0.x, p0.y);
            this.ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
            this.ctx.stroke();
            this.ctx.restore();
        }

        // Draw mouse cursor/debug
        this.ctx.fillStyle = "cyan";
        this.ctx.beginPath();
        this.ctx.arc(this.mousePos.x, this.mousePos.y, 5, 0, Math.PI * 2);
        this.ctx.fill();
    }

    private drawBezier(road: RoadSegment) {
        this.ctx.beginPath();
        this.ctx.moveTo(road.p0.x, road.p0.y);
        this.ctx.bezierCurveTo(road.p1.x, road.p1.y, road.p2.x, road.p2.y, road.p3.x, road.p3.y);
        this.ctx.stroke();
    }
}
