import GameCanvas from "./game/GameCanvas";

export default function Home() {
  return (
    <main className="w-screen h-screen overflow-hidden bg-zinc-900">
      <GameCanvas />

      {/* HUD Layer placeholder - as per TDD Phase 5, just a placeholder for now */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <h1 className="text-white text-2xl font-bold opacity-50 select-none">Freeways Clone</h1>
        <p className="text-zinc-400 text-sm">Click and drag to draw roads</p>
      </div>
    </main>
  );
}
