import React, { useState } from 'react';
import { Sword, Shield, Footprints, Zap, Skull } from 'lucide-react';

interface Enemy {
    name: string;
    hp: number;
    max_hp?: number;
    type?: string;
}

interface CombatOverlayProps {
    enemies: Enemy[];
    onAction: (action: string, target?: string) => void;
}

const CombatOverlay: React.FC<CombatOverlayProps> = ({ enemies, onAction }) => {
    const [selectedEnemy, setSelectedEnemy] = useState<number | null>(0); // Default first enemy selected

    return (

        <div className="absolute inset-x-0 bottom-[160px] z-[1000] bg-gradient-to-t to-transparent p-4 pb-20 animate-in slide-in-from-bottom duration-500">


            
            {/* Header */}
            <div className="flex items-center justify-between mb-3 border-b border-red-900/50 pb-1">
                <h2 className="text-xl text-red-500 font-fantasy tracking-widest animate-pulse drop-shadow-[0_0_10px_rgba(255,0,0,0.5)]">
                    ⚔️ COMBATE
                </h2>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                    Turno do Jogador
                </div>
            </div>

            {/* Enemies Grid */}
            <div className="flex gap-3 overflow-x-auto pb-2 mb-3 custom-scrollbar">
                {enemies.map((enemy, index) => (
                    <button
                        key={index}
                        onClick={() => setSelectedEnemy(index)}
                        className={`relative flex-shrink-0 w-36 bg-black/60 border rounded-lg p-3 transition-all duration-300 group
                            ${selectedEnemy === index
                                ? 'border-red-500 scale-105 shadow-[0_0_15px_rgba(220,38,38,0.4)]'
                                : 'border-white/10 hover:border-red-500/50 hover:bg-red-900/10'}`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-gray-200 truncate text-sm">{enemy.name}</span>
                            <Skull size={14} className="text-red-900" />
                        </div>

                        {/* HP Bar */}
                        <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden mb-1">
                            <div
                                className="bg-red-600 h-full transition-all duration-500"
                                style={{ width: '100%' }} // Mock 100% HP for now as backend doesn't track current HP yet
                            ></div>
                        </div>
                        <div className="text-[10px] text-right text-gray-400">
                            HP: {enemy.hp}
                        </div>

                        {/* Selection Indicator */}
                        {selectedEnemy === index && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rotate-45"></div>
                        )}
                    </button>
                ))}
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <button
                    onClick={() => onAction("ATACAR", enemies[selectedEnemy || 0].name)}
                    className="flex items-center gap-2 bg-red-900/20 hover:bg-red-600 border border-red-500/50 text-red-100 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all hover:scale-105 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)] active:scale-95"
                >
                    <Sword size={16} /> Atacar
                </button>

                <button
                    onClick={() => onAction("DEFENDER")}
                    className="flex items-center gap-2 bg-blue-900/20 hover:bg-blue-600 border border-blue-500/50 text-blue-100 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all hover:scale-105 active:scale-95"
                >
                    <Shield size={16} /> Defender
                </button>

                <button
                    onClick={() => onAction("HABILIDADE", enemies[selectedEnemy || 0].name)}
                    className="flex items-center gap-2 bg-purple-900/20 hover:bg-purple-600 border border-purple-500/50 text-purple-100 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all hover:scale-105 active:scale-95"
                >
                    <Zap size={16} /> Magia
                </button>

                <button
                    onClick={() => onAction("FUGIR")}
                    className="flex items-center gap-2 bg-gray-800/50 hover:bg-gray-700 border border-gray-600 text-gray-300 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm transition-all hover:scale-105 active:scale-95 ml-auto"
                >
                    <Footprints size={16} /> Fugir
                </button>
            </div>
        </div>
    );
};

export default CombatOverlay;