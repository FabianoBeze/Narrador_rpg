import React, { useState } from 'react';
import { Dices, Hexagon, Square, Triangle, Circle } from 'lucide-react';
import { playSound } from '../utils/sound';

interface DiceRollerProps {
    onRoll: (result: string, total: number, isCritical: boolean) => void;
    onClose: () => void;
}

const DiceRoller: React.FC<DiceRollerProps> = ({ onRoll, onClose }) => {
    const [selectedDice, setSelectedDice] = useState<number>(20);
    const [modifier, setModifier] = useState<number>(0);
    const [isRolling, setIsRolling] = useState(false);

    const diceTypes = [
        { sides: 4, label: 'd4', icon: Triangle },
        { sides: 6, label: 'd6', icon: Square },
        { sides: 8, label: 'd8', icon: Triangle }, // Abstract representation
        { sides: 10, label: 'd10', icon: Circle },
        { sides: 12, label: 'd12', icon: Hexagon },
        { sides: 20, label: 'd20', icon: Hexagon },
    ];

    const handleRoll = () => {
        setIsRolling(true);
        playSound('dice'); // Sound effect!

        // Simple animation delay
        setTimeout(() => {
            const rawRoll = Math.floor(Math.random() * selectedDice) + 1;
            const total = rawRoll + modifier;

            let resultText = `Rolou do d${selectedDice}: **${rawRoll}**`;
            if (modifier !== 0) {
                resultText += ` (${modifier > 0 ? '+' : ''}${modifier}) = **${total}**`;
            } else {
                resultText += ` = **${total}**`;
            }

            const isCriticalSuccess = selectedDice === 20 && rawRoll === 20;
            const isCriticalFail = rawRoll === 1;

            if (isCriticalSuccess) playSound('success');
            if (isCriticalFail) playSound('fail');

            onRoll(resultText, total, isCriticalSuccess || isCriticalFail);
            setIsRolling(false);
        }, 600);
    };

    return (
        <div className="absolute bottom-24 right-4 md:right-8 bg-[#1a0b2e]/95 backdrop-blur-xl border border-[#ffd700]/30 p-6 rounded-2xl shadow-2xl w-72 animate-in slide-in-from-bottom-10 z-50">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-[#ffd700] font-fantasy text-lg flex items-center gap-2">
                    <Dices size={20} /> Rolador de Dados
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white text-xs uppercase tracking-wide">
                    Fechar
                </button>
            </div>

            {/* Dice Selection */}
            <div className="grid grid-cols-3 gap-2 mb-4">
                {diceTypes.map((d) => (
                    <button
                        key={d.label}
                        onClick={() => setSelectedDice(d.sides)}
                        className={`p-2 rounded border transition-all flex flex-col items-center justify-center gap-1 ${selectedDice === d.sides
                            ? 'bg-[#ffd700] text-black border-[#ffd700] shadow-[0_0_10px_rgba(255,215,0,0.5)]'
                            : 'bg-black/40 text-gray-400 border-white/10 hover:border-white/30 hover:text-white'
                            }`}
                    >
                        {/* We could use specific icons here, but for now simple text/shape is fine */}
                        <d.icon size={16} className={selectedDice === d.sides ? "fill-current" : ""} />
                        <span className="text-xs font-bold">{d.label}</span>
                    </button>
                ))}
            </div>

            {/* Modifier */}
            <div className="flex items-center justify-between mb-6 bg-black/40 rounded p-2 border border-white/5">
                <span className="text-gray-400 text-sm">Modificador</span>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setModifier(m => m - 1)}
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                    >-</button>
                    <span className="text-[#ffd700] font-bold w-6 text-center">{modifier > 0 ? `+${modifier}` : modifier}</span>
                    <button
                        onClick={() => setModifier(m => m + 1)}
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                    >+</button>
                </div>
            </div>

            {/* Action Button */}
            <button
                onClick={handleRoll}
                disabled={isRolling}
                className={`w-full py-3 rounded-lg font-bold uppercase tracking-wider text-sm transition-all ${isRolling
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#ffd700] to-[#b49f3e] text-black hover:shadow-[0_0_15px_rgba(255,215,0,0.4)] hover:scale-105'
                    }`}
            >
                {isRolling ? 'Rolando...' : 'Rolar!'}
            </button>
        </div>
    );
};

export default DiceRoller;
