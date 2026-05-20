import React from 'react';
import { Package, Trash2, Shield, Sword, FlaskRound, Scroll, Key, Gem, Coins, Shirt } from 'lucide-react';

interface InventoryProps {
    items: string[];
    onRemove?: (item: string) => void;
}

const getIconForItem = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('espada') || n.includes('adaga') || n.includes('machado') || n.includes('lâmina') || n.includes('arco')) return <Sword size={20} />;
    if (n.includes('escudo')) return <Shield size={20} />;
    if (n.includes('poção') || n.includes('frasco') || n.includes('elixir')) return <FlaskRound size={20} />;
    if (n.includes('armadura') || n.includes('couro') || n.includes('manto') || n.includes('traje')) return <Shirt size={20} />;
    if (n.includes('pergaminho') || n.includes('mapa') || n.includes('carta') || n.includes('livro')) return <Scroll size={20} />;
    if (n.includes('chave')) return <Key size={20} />;
    if (n.includes('moeda') || n.includes('ouro') || n.includes('prata')) return <Coins size={20} />;
    if (n.includes('joia') || n.includes('pedra') || n.includes('cristal') || n.includes('colar') || n.includes('anel')) return <Gem size={20} />;
    return <Package size={20} />;
};

const Inventory: React.FC<InventoryProps> = ({ items, onRemove }) => {
    // Deduplicate items and count quantities
    const groupedItems = items.reduce((acc, item) => {
        acc[item] = (acc[item] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="bg-gradient-to-br from-[#1a1a1a]/90 to-[#0a0a0a]/90 rounded-xl p-4 border border-[#ffd700]/20 backdrop-blur-md shadow-xl">
            <h3 className="text-[#ffd700] text-sm font-bold mb-4 flex items-center gap-2 uppercase tracking-wide border-b border-[#ffd700]/10 pb-2 font-serif">
                <Package size={16} /> Inventário
                <span className="ml-auto text-xs text-gray-400 bg-black/40 px-2 py-1 rounded-full border border-white/5">{items.length} slots</span>
            </h3>

            <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {Object.keys(groupedItems).length === 0 ? (
                    <div className="col-span-4 text-center py-8 text-gray-500 italic text-xs border border-dashed border-white/10 rounded-lg">
                        Mochila vazia...
                    </div>
                ) : (
                    Object.entries(groupedItems).map(([item, count], index) => (
                        <div
                            key={`${item}-${index}`}
                            className="group relative aspect-square bg-black/40 hover:bg-[#ffd700]/10 rounded-lg border border-white/10 hover:border-[#ffd700]/50 transition-all flex flex-col items-center justify-center cursor-pointer"
                            title={item}
                        >
                            <div className="text-[#ffd700] group-hover:scale-110 transition-transform drop-shadow-[0_0_5px_rgba(255,215,0,0.3)]">
                                {getIconForItem(item)}
                            </div>

                            {count > 1 && (
                                <div className="absolute top-0.5 right-0.5 bg-[#ffd700] text-black text-[9px] font-bold px-1 rounded-sm min-w-[14px] text-center">
                                    {count}
                                </div>
                            )}

                            {/* Tooltip on Hose */}
                            <div className="absolute inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="bg-black/90 text-[9px] text-white px-1 py-0.5 rounded truncate max-w-full mb-1 border border-white/10">
                                    {item.split(' ')[0]}
                                </span>
                            </div>
                        </div>
                    ))
                )}
                {/* Empty Slots Fillers (Visual polish) */}
                {Array.from({ length: Math.max(0, 12 - Object.keys(groupedItems).length) }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square bg-white/5 rounded-lg border border-white/5 opacity-30"></div>
                ))}
            </div>

            <div className="mt-3 text-[10px] text-gray-500/80 text-center font-serif italic border-t border-white/5 pt-2">
                "Carregue apenas o essencial."
            </div>
        </div>
    );
};

export default Inventory;
