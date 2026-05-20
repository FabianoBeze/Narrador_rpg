import React, { useState, useEffect } from 'react';
import { User, Dice5, Sword, Brain, Heart, Crown, Cpu, Ghost } from 'lucide-react';

interface CharacterSheetProps {
    system: string;
    onSubmit: (data: any) => void;
    onCancel: () => void;
}

const CharacterSheet: React.FC<CharacterSheetProps> = ({ system, onSubmit, onCancel }) => {
    const [name, setName] = useState("");
    const [charClass, setCharClass] = useState("");
    const [stats, setStats] = useState<any>({});
    const [selectedAvatar, setSelectedAvatar] = useState("");
    const [avatarSeed, setAvatarSeed] = useState("hero");

    // Debounce Name to prevent lag
    useEffect(() => {
        const timer = setTimeout(() => {
            if (name) setAvatarSeed(name);
        }, 500);
        return () => clearTimeout(timer);
    }, [name]);

    // Update Avatar
    useEffect(() => {
        const style = system === 'Cyberpunk' ? 'bottts' : system === 'Vampire' ? 'lorelei' : 'adventurer';
        setSelectedAvatar(`https://api.dicebear.com/9.x/${style}/svg?seed=${avatarSeed}`);
    }, [avatarSeed, system]);

    const randomizeAvatar = () => {
        setAvatarSeed(Math.random().toString(36).substring(7));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            name,
            character_class: charClass,
            stats: { ...stats, avatar: selectedAvatar }
        });
    };

    // --- RENDERERS ---

    const renderDnD = () => (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-yellow-500 font-bold mb-1">Raça</label>
                    <input autoFocus type="text" className="w-full p-2 bg-gray-800 text-white border border-gray-600 rounded"
                        onChange={e => setStats({ ...stats, race: e.target.value })} />
                </div>
                <div>
                    <label className="block text-yellow-500 font-bold mb-1">Classe</label>
                    <input type="text" className="w-full p-2 bg-gray-800 text-white border border-gray-600 rounded"
                        value={charClass} onChange={e => setCharClass(e.target.value)} />
                </div>
            </div>
            <div>
                <h3 className="text-yellow-500 border-b border-gray-700 pb-2 mb-2">Atributos</h3>
                <div className="grid grid-cols-3 gap-2">
                    {['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma'].map(attr => (
                        <div key={attr}>
                            <label className="block text-gray-400 text-xs">{attr.substring(0, 3).toUpperCase()}</label>
                            <input type="number" defaultValue={10} className="w-full p-2 bg-gray-900 text-white border border-gray-700 rounded text-center"
                                onChange={e => setStats({ ...stats, [attr.toLowerCase()]: parseInt(e.target.value) })} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderCyberpunk = () => (
        <div className="space-y-4">
            <div>
                <label className="block text-green-400 font-mono mb-1">Role</label>
                <select className="w-full p-2 bg-gray-900 text-green-400 border border-green-900 font-mono"
                    value={charClass} onChange={e => setCharClass(e.target.value)}>
                    <option value="">Selecione...</option>
                    <option value="Solo">Solo</option>
                    <option value="Netrunner">Netrunner</option>
                    <option value="Techie">Techie</option>
                </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
                {['INT', 'REF', 'TECH', 'COOL'].map(stat => (
                    <div key={stat} className="flex justify-between items-center bg-gray-900 p-2 border-l-2 border-green-500">
                        <span className="text-green-500">{stat}</span>
                        <input type="number" defaultValue={6} className="w-12 bg-transparent text-white text-right"
                            onChange={e => setStats({ ...stats, [stat.toLowerCase()]: parseInt(e.target.value) })} />
                    </div>
                ))}
            </div>
        </div>
    );

    const renderVampire = () => (
        <div className="space-y-4">
            <div>
                <label className="block text-red-500 font-serif mb-1">Clã</label>
                <select className="w-full p-2 bg-gray-900 text-red-400 border border-red-900 font-serif"
                    value={charClass} onChange={e => setCharClass(e.target.value)}>
                    <option value="">Selecione...</option>
                    <option value="Ventrue">Ventrue</option>
                    <option value="Toreador">Toreador</option>
                    <option value="Brujah">Brujah</option>
                </select>
            </div>
            <div className="space-y-2">
                <div className="flex justify-between text-red-400 font-serif"><span>Físico</span>
                    <div className="flex gap-1">{[1, 2, 3, 4, 5].map(i => <div key={i} onClick={() => setStats({ ...stats, phys: i })}
                        className={`w-3 h-3 rounded-full border border-red-500 cursor-pointer ${i <= (stats.phys || 1) ? 'bg-red-500' : ''}`} />)}</div>
                </div>
                <div className="flex justify-between text-red-400 font-serif"><span>Social</span>
                    <div className="flex gap-1">{[1, 2, 3, 4, 5].map(i => <div key={i} onClick={() => setStats({ ...stats, soc: i })}
                        className={`w-3 h-3 rounded-full border border-red-500 cursor-pointer ${i <= (stats.soc || 1) ? 'bg-red-500' : ''}`} />)}</div>
                </div>
                <div className="flex justify-between text-red-400 font-serif"><span>Mental</span>
                    <div className="flex gap-1">{[1, 2, 3, 4, 5].map(i => <div key={i} onClick={() => setStats({ ...stats, ment: i })}
                        className={`w-3 h-3 rounded-full border border-red-500 cursor-pointer ${i <= (stats.ment || 1) ? 'bg-red-500' : ''}`} />)}</div>
                </div>
            </div>
        </div>
    );

    const renderGurps = () => (
        <div className="space-y-4">
            <input type="text" placeholder="Conceito (Ex: Soldado)" className="w-full p-2 bg-gray-800 text-white rounded"
                onChange={e => setCharClass(e.target.value)} />
            <div className="grid grid-cols-4 gap-2">
                {['ST', 'DX', 'IQ', 'HT'].map(stat => (
                    <div key={stat} className="bg-blue-900/20 p-2 rounded border border-blue-500/30 text-center">
                        <label className="block text-blue-400 font-bold">{stat}</label>
                        <input type="number" defaultValue={10} className="w-full bg-transparent text-white text-center font-bold"
                            onChange={e => setStats({ ...stats, [stat.toLowerCase()]: parseInt(e.target.value) })} />
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80">
            {/* FORCE WIDTH AND HEIGHT */}
            <div className="w-[800px] h-[600px] max-w-full max-h-[90vh] bg-gray-900 rounded-xl shadow-2xl border border-gray-700 flex flex-col md:flex-row overflow-hidden">

                {/* Left: Identity */}
                <div className="w-full md:w-1/3 bg-gray-950 p-6 flex flex-col items-center border-r border-gray-800 overflow-y-auto">
                    <h2 className="text-2xl text-white mb-6 font-bold flex gap-2 items-center">
                        <User size={24} /> Criar Herói
                    </h2>

                    <div className="relative mb-6 group cursor-pointer" onClick={randomizeAvatar}>
                        <img src={selectedAvatar} alt="Avatar" className="w-48 h-48 rounded-full border-4 border-gray-700 hover:border-white transition-colors bg-gray-800" />
                        <div className="absolute bottom-2 right-2 bg-white text-black p-2 rounded-full shadow-lg">
                            <Dice5 size={20} />
                        </div>
                    </div>

                    <div className="w-full">
                        <label className="block text-gray-400 text-sm mb-1 uppercase tracking-wider">Nome</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-3 bg-gray-800 text-white text-lg rounded border border-gray-600 focus:border-white outline-none"
                            placeholder="Nome do Personagem"
                        />
                    </div>
                </div>

                {/* Right: Stats */}
                <div className="w-full md:w-2/3 p-6 bg-gray-900 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                        <div>
                            <h1 className="text-3xl text-white font-bold">{name || "Novo Personagem"}</h1>
                            <span className="text-gray-500 uppercase text-sm">{system} System</span>
                        </div>
                        {system === 'D&D' && <Crown size={32} className="text-yellow-500" />}
                        {system === 'Cyberpunk' && <Cpu size={32} className="text-green-500" />}
                        {system === 'Vampire' && <Ghost size={32} className="text-red-500" />}
                        {system === 'GURPS' && <Brain size={32} className="text-blue-500" />}
                    </div>

                    <form onSubmit={handleSubmit}>
                        {system === 'D&D' && renderDnD()}
                        {system === 'Cyberpunk' && renderCyberpunk()}
                        {system === 'Vampire' && renderVampire()}
                        {system === 'GURPS' && renderGurps()}

                        <div className="flex gap-4 mt-8 pt-4 border-t border-gray-800">
                            <button type="button" onClick={onCancel} className="px-6 py-3 text-gray-400 hover:text-white rounded border border-gray-700 hover:bg-gray-800 transition-colors">
                                Voltar
                            </button>
                            <button type="submit" className="flex-1 px-6 py-3 bg-white text-black font-bold rounded hover:bg-gray-200 transition-transform hover:-translate-y-1 shadow-lg">
                                INICIAR AVENTURA
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CharacterSheet;
