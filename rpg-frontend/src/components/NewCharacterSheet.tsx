import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';

interface NewCharacterSheetProps {
    system: string;
    onSubmit: (data: any) => void;
    onCancel: () => void;
}

// Sub-component for Dot Ratings (1-5)
const DotRating: React.FC<{
    value: number;
    max?: number;
    onChange: (val: number) => void;
    readOnly?: boolean;
    color?: string;
    isEmptyOutline?: boolean;
}> = ({ value, max = 5, onChange, readOnly = false, color = '#b91c1c', isEmptyOutline = true }) => {
    return (
        <div style={{ display: 'flex', gap: '2px' }}>
            {Array.from({ length: max }).map((_, i) => {
                const filled = i < value;
                return (
                    <div
                        key={i}
                        onClick={() => !readOnly && onChange(i + 1 === value ? 0 : i + 1)} // Allow toggle off if clicking current max
                        style={{
                            width: '12px', height: '12px',
                            borderRadius: '50%',
                            border: `1px solid ${filled ? color : (isEmptyOutline ? '#555' : 'transparent')}`,
                            backgroundColor: filled ? color : 'transparent',
                            cursor: readOnly ? 'default' : 'pointer',
                        }}
                    />
                );
            })}
        </div>
    );
};

const NewCharacterSheet: React.FC<NewCharacterSheetProps> = ({ system, onSubmit, onCancel }) => {
    const [name, setName] = useState("");
    const [charClass, setCharClass] = useState(""); // Used as Concept/Archetype/Class
    const [race, setRace] = useState(""); // Used as Clan/Race
    const [alignment, setAlignment] = useState(""); // Nature
    const [background, setBackground] = useState(""); // Demeanor

    // --- D&D 5e State ---
    const RACES: any = {
        'Humano': { stats: { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 }, speed: '9m', image: '/images/races/Humano.webp' },
        'Elfo': { stats: { des: 2 }, speed: '9m', image: '/images/races/Elfo.png' },
        'Anão': { stats: { con: 2 }, speed: '7.5m', image: '/images/races/Anao.webp' },
        'Halfling': { stats: { des: 2 }, speed: '7.5m', image: '/images/races/Halfling.webp' },
        'Draconato': { stats: { for: 2, car: 1 }, speed: '9m', image: '/images/races/Draconato.webp' },
        'Tiefling': { stats: { int: 1, car: 2 }, speed: '9m', image: '/images/races/Tiefling.webp' },
    };
    const CLASSES: any = {
        'Guerreiro': { hp: 10, saves: ['for', 'con'] },
        'Mago': { hp: 6, saves: ['int', 'sab'] },
        'Ladino': { hp: 8, saves: ['des', 'int'] },
        'Clérigo': { hp: 8, saves: ['sab', 'car'] },
        'Bárbaro': { hp: 12, saves: ['for', 'con'] },
        'Paladino': { hp: 10, saves: ['sab', 'car'] },
    };
    const [savingThrows, setSavingThrows] = useState<string[]>([]);
    const [stats, setStats] = useState<any>({ for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 });
    const [proficiencies, setProficiencies] = useState<string[]>([]);

    // --- Vampire State ---
    const CLANS = ['Brujah', 'Gangrel', 'Malkaviano', 'Nosferatu', 'Toreador', 'Tremere', 'Ventrue', 'Caitiff'];
    const [generation, setGeneration] = useState(13);
    const [sire, setSire] = useState("");
    const [vampireAttributes, setVampireAttributes] = useState<any>({
        physical: { Strength: 1, Dexterity: 1, Stamina: 1 },
        social: { Charisma: 1, Manipulation: 1, Appearance: 1 },
        mental: { Perception: 1, Intelligence: 1, Wits: 1 }
    });
    const [vampireAbilities, setVampireAbilities] = useState<any>({
        talents: { Alertness: 0, Athletics: 0, Brawl: 0, Dodge: 0, Empathy: 0, Expression: 0, Intimidation: 0, Leadership: 0, Streetwise: 0, Subterfuge: 0 },
        skills: { AnimalKen: 0, Crafts: 0, Drive: 0, Etiquette: 0, Firearms: 0, Melee: 0, Performance: 0, Security: 0, Stealth: 0, Survival: 0 },
        knowledges: { Academics: 0, Computer: 0, Finance: 0, Investigation: 0, Law: 0, Linguistics: 0, Medicine: 0, Occult: 0, Politics: 0, Science: 0 }
    });
    const [disciplines, setDisciplines] = useState<{ name: string; val: number }[]>([
        { name: "", val: 1 }, { name: "", val: 1 }, { name: "", val: 1 }
    ]);
    const [backgrounds, setBackgrounds] = useState<{ name: string; val: number }[]>([
        { name: "Generation", val: 1 }, { name: "Resources", val: 0 }, { name: "Retainer", val: 0 }
    ]);
    const [virtues, setVirtues] = useState({ Conscience: 1, SelfControl: 1, Courage: 1 });
    const [humanity, setHumanity] = useState(7);
    const [willpower, setWillpower] = useState(5);
    const [bloodPool, setBloodPool] = useState(10);

    // --- Cyberpunk State ---
    const CYBERPUNK_ROLES = ['Rockerboy', 'Solo', 'Netrunner', 'Tech', 'Medtech', 'Media', 'Exec', 'Lawman', 'Fixer', 'Nomad'];
    const [cpRole, setCpRole] = useState("");
    const [cpStats, setCpStats] = useState<any>({
        INT: 6, REF: 6, DEX: 6, TECH: 6, COOL: 6, WILL: 6, LUCK: 6, MOVE: 6, BODY: 6, EMP: 6
    });
    const [cpHP, setCpHP] = useState(0);
    const [cpHumanity, setCpHumanity] = useState(0);

    const [cpSkills, setCpSkills] = useState<any>({
        Awareness: { val: 0, stat: 'INT' },
        Body: { val: 0, stat: 'BODY' },
        Control: { val: 0, stat: 'COOL' },
        Education: { val: 0, stat: 'INT' },
        Fighting: { val: 0, stat: 'DEX' },
        Performance: { val: 0, stat: 'COOL' },
        Ranged: { val: 0, stat: 'REF' },
        Social: { val: 0, stat: 'EMP' },
        Tech: { val: 0, stat: 'TECH' },
    });
    const [cyberware, setCyberware] = useState("");
    const [gear, setGear] = useState("");

    // --- GURPS 4E State ---
    const [gurpsAttributes, setGurpsAttributes] = useState({ ST: 10, DX: 10, IQ: 10, HT: 10 });
    const [gurpsSecondary, setGurpsSecondary] = useState({ HP: 10, Will: 10, Per: 10, FP: 10, BasicSpeed: 5, BasicMove: 5 });
    const [gurpsPoints, setGurpsPoints] = useState({ total: 150, unspent: 0 });
    const [gurpsAdvantages, setGurpsAdvantages] = useState("");
    const [gurpsDisadvantages, setGurpsDisadvantages] = useState("");
    const [gurpsSkills, setGurpsSkills] = useState("");

    // Auto-calc derived stats
    useEffect(() => {
        if (system === 'Cyberpunk') {
            const body = cpStats.BODY || 0;
            const will = cpStats.WILL || 0;
            setCpHP(10 + (body * 5));
            const emp = cpStats.EMP || 0;
            setCpHumanity(emp * 10);
        } else if (system === 'GURPS') {
            const { ST, DX, IQ, HT } = gurpsAttributes;
            setGurpsSecondary({
                HP: ST,
                Will: IQ,
                Per: IQ,
                FP: HT,
                BasicSpeed: (HT + DX) / 4,
                BasicMove: Math.floor((HT + DX) / 4)
            });
        }
    }, [cpStats, gurpsAttributes, system]);

    // --- D&D Handlers (Snipped if redundant but kept for overwrite) ---
    const handleRaceChange = (newRace: string) => {
        const oldBonuses = RACES[race]?.stats || {};
        const newBonuses = RACES[newRace]?.stats || {};
        setStats((prev: any) => {
            const next = { ...prev };
            Object.keys(oldBonuses).forEach(k => next[k] -= oldBonuses[k]);
            Object.keys(newBonuses).forEach(k => next[k] += newBonuses[k]);
            return next;
        });
        setRace(newRace);
    };

    const handleClassChange = (newClass: string) => {
        const cls = CLASSES[newClass];
        if (cls) setSavingThrows(cls.saves);
        setCharClass(newClass);
    };

    const getModifier = (val: number) => Math.floor((val - 10) / 2);
    const toggleProficiency = (skill: string) => {
        setProficiencies(prev => prev.includes(skill) ? prev.filter(p => p !== skill) : [...prev, skill]);
    };

    // --- Shared Submit ---
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const baseData = { name, system, alignment, background };
        let resultData = {};

        if (system === 'Vampire') {
            resultData = {
                ...baseData,
                character_class: charClass,
                race: race,
                stats: { clan: race, generation, sire, nature: alignment, demeanor: background, attributes: vampireAttributes, abilities: vampireAbilities, disciplines, backgrounds, virtues, humanity, willpower, bloodPool, avatar: '/images/vampire_placeholder.png' }
            };
        } else if (system === 'Cyberpunk') {
            resultData = {
                ...baseData,
                character_class: cpRole,
                stats: { role: cpRole, stats: cpStats, hp: cpHP, humanity: cpHumanity, skills: cpSkills, cyberware, gear, avatar: '/images/cyberpunk_placeholder.png' }
            };
        } else if (system === 'GURPS') {
            resultData = {
                ...baseData,
                character_class: "Adventurer",
                stats: { attributes: gurpsAttributes, secondary: gurpsSecondary, advantages: gurpsAdvantages, disadvantages: gurpsDisadvantages, skills: gurpsSkills, points: gurpsPoints, avatar: '/images/gurps_placeholder.png' }
            };
        } else {
            // Default D&D
            resultData = {
                ...baseData,
                character_class: charClass,
                stats: { ...stats, race, hp: 10 + getModifier(stats.con), ac: 10 + getModifier(stats.des), proficiencies, savingThrows, avatar: RACES[race]?.image || '' }
            };
        }

        onSubmit(resultData);
    };

    // --- Renderers ---

    const renderCyberpunk = () => (
        <div style={{
            display: 'flex', flexDirection: 'column', minHeight: '100%',
            fontFamily: "'Courier New', Courier, monospace", color: '#00ff9d',
            backgroundColor: 'rgba(5, 5, 10, 0.95)', padding: '1rem', borderRadius: '8px',
            border: '2px solid #00ff9d',
            boxShadow: '0 0 20px rgba(0, 255, 157, 0.2)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '2px solid #ff003c', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1, marginRight: '1rem' }}>
                    <label style={{ display: 'block', color: '#ff003c', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Handle</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', backgroundColor: 'rgba(0,0,0,0.5)', border: '1px solid #00ff9d', color: '#00ff9d', padding: '0.5rem', fontSize: '1.25rem', fontWeight: 'bold', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', color: '#ff003c', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Role</label>
                    <select value={cpRole} onChange={e => setCpRole(e.target.value)} style={{ width: '100%', backgroundColor: 'rgba(0,0,0,0.5)', border: '1px solid #00ff9d', color: '#00ff9d', padding: '0.5rem', fontSize: '1.25rem', fontWeight: 'bold', outline: 'none' }}>
                        <option value="">SELECT ROLE...</option>
                        {CYBERPUNK_ROLES.map(r => <option key={r} value={r}>{r.toUpperCase()}</option>)}
                    </select>
                </div>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ color: '#ff003c', fontWeight: 'bold', fontSize: '1.125rem', marginBottom: '0.5rem', borderBottom: '1px solid rgba(255, 0, 60, 0.3)' }}>STATS</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
                    {Object.keys(cpStats).map(stat => (
                        <div key={stat} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', padding: '0.5rem', border: '1px solid rgba(0, 255, 157, 0.3)' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{stat}</label>
                            <input type="number" min="1" max="8" value={cpStats[stat]} onChange={e => setCpStats({ ...cpStats, [stat]: parseInt(e.target.value) || 0 })} style={{ width: '100%', backgroundColor: 'transparent', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: 'white', border: 'none', outline: 'none' }} />
                        </div>
                    ))}
                </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1, backgroundColor: 'rgba(255, 0, 60, 0.1)', border: '1px solid #ff003c', padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <label style={{ color: '#ff003c', fontWeight: 'bold', fontSize: '0.875rem' }}>HIT POINTS</label>
                    <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'white' }}>{cpHP}</span>
                </div>
                <div style={{ flex: 1, backgroundColor: 'rgba(0, 255, 157, 0.1)', border: '1px solid #00ff9d', padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <label style={{ color: '#00ff9d', fontWeight: 'bold', fontSize: '0.875rem' }}>HUMANITY</label>
                    <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'white' }}>{cpHumanity}</span>
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flex: 1 }}>
                <div style={{ border: '1px solid rgba(0, 255, 157, 0.3)', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                    <h3 style={{ color: '#ff003c', fontWeight: 'bold', marginBottom: '1rem', borderBottom: '1px solid rgba(255, 0, 60, 0.3)' }}>SKILLS</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {Object.keys(cpSkills).map(key => (
                            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{key}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input type="range" min="0" max="10" value={cpSkills[key].val} onChange={e => setCpSkills({ ...cpSkills, [key]: { ...cpSkills[key], val: parseInt(e.target.value) } })} style={{ accentColor: '#00ff9d', height: '0.5rem', backgroundColor: '#374151', borderRadius: '0.5rem', appearance: 'none', width: '6rem' }} />
                                    <span style={{ width: '1.5rem', textAlign: 'right', fontWeight: 'bold' }}>{cpSkills[key].val}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ flex: 1, border: '1px solid rgba(0, 255, 157, 0.3)', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                        <h3 style={{ color: '#ff003c', fontWeight: 'bold', marginBottom: '0.5rem', borderBottom: '1px solid rgba(255, 0, 60, 0.3)' }}>CYBERWARE</h3>
                        <textarea value={cyberware} onChange={e => setCyberware(e.target.value)} style={{ width: '100%', height: 'calc(100% - 2rem)', backgroundColor: 'transparent', fontSize: '0.75rem', color: '#00ff9d', resize: 'none', border: 'none', outline: 'none', fontFamily: 'monospace' }} placeholder="List installed cyberware..." />
                    </div>
                    <div style={{ flex: 1, border: '1px solid rgba(0, 255, 157, 0.3)', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                        <h3 style={{ color: '#ff003c', fontWeight: 'bold', marginBottom: '0.5rem', borderBottom: '1px solid rgba(255, 0, 60, 0.3)' }}>GEAR & WEAPONS</h3>
                        <textarea value={gear} onChange={e => setGear(e.target.value)} style={{ width: '100%', height: 'calc(100% - 2rem)', backgroundColor: 'transparent', fontSize: '0.75rem', color: '#00ff9d', resize: 'none', border: 'none', outline: 'none', fontFamily: 'monospace' }} placeholder="List weapons and equipment..." />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderVampire = () => (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', fontFamily: 'Georgia, serif', color: '#e5e5e5', backgroundColor: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '8px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem', borderBottom: '2px solid #880000', paddingBottom: '1rem' }}>
                <div className="flex flex-col gap-2">
                    <input type="text" placeholder="Nome" value={name} onChange={e => setName(e.target.value)} className="bg-transparent border-b border-gray-600 text-lg font-bold text-[#ffd700] focus:outline-none focus:border-red-600" />
                    <label className="text-xs uppercase text-gray-500">Nome</label>
                    <select value={race} onChange={e => setRace(e.target.value)} className="bg-transparent border-b border-gray-600 text-white focus:outline-none">
                        <option value="" className="text-black">Selecione Clã...</option>
                        {CLANS.map(c => <option key={c} value={c} className="text-black">{c}</option>)}
                    </select>
                    <label className="text-xs uppercase text-gray-500">Clã</label>
                </div>
                <div className="flex flex-col gap-2">
                    <input type="text" placeholder="Natureza" value={alignment} onChange={e => setAlignment(e.target.value)} className="bg-transparent border-b border-gray-600 text-white focus:outline-none" />
                    <label className="text-xs uppercase text-gray-500">Natureza</label>
                    <input type="number" placeholder="Geração" value={generation} onChange={e => setGeneration(parseInt(e.target.value))} className="bg-transparent border-b border-gray-600 text-white focus:outline-none" />
                    <label className="text-xs uppercase text-gray-500">Geração</label>
                </div>
                <div className="flex flex-col gap-2">
                    <input type="text" placeholder="Comportamento" value={background} onChange={e => setBackground(e.target.value)} className="bg-transparent border-b border-gray-600 text-white focus:outline-none" />
                    <label className="text-xs uppercase text-gray-500">Comportamento (Demeanor)</label>
                    <input type="text" placeholder="Senhor" value={sire} onChange={e => setSire(e.target.value)} className="bg-transparent border-b border-gray-600 text-white focus:outline-none" />
                    <label className="text-xs uppercase text-gray-500">Senhor</label>
                </div>
            </div>
            <div className="mb-4">
                <h3 className="text-center font-bold text-[#b91c1c] text-xl border-b border-gray-700 mb-2 font-fantasy tracking-widest">ATRIBUTOS</h3>
                <div className="grid grid-cols-3 gap-6 text-sm">
                    <div>
                        <h4 className="text-center text-gray-400 mb-2 font-bold">Físico</h4>
                        {Object.keys(vampireAttributes.physical).map(attr => (<div key={attr} className="flex justify-between items-center mb-1"><span>{attr}</span><DotRating value={vampireAttributes.physical[attr]} onChange={(v) => setVampireAttributes({ ...vampireAttributes, physical: { ...vampireAttributes.physical, [attr]: v } })} /></div>))}
                    </div>
                    <div>
                        <h4 className="text-center text-gray-400 mb-2 font-bold">Social</h4>
                        {Object.keys(vampireAttributes.social).map(attr => (<div key={attr} className="flex justify-between items-center mb-1"><span>{attr}</span><DotRating value={vampireAttributes.social[attr]} onChange={(v) => setVampireAttributes({ ...vampireAttributes, social: { ...vampireAttributes.social, [attr]: v } })} /></div>))}
                    </div>
                    <div>
                        <h4 className="text-center text-gray-400 mb-2 font-bold">Mental</h4>
                        {Object.keys(vampireAttributes.mental).map(attr => (<div key={attr} className="flex justify-between items-center mb-1"><span>{attr}</span><DotRating value={vampireAttributes.mental[attr]} onChange={(v) => setVampireAttributes({ ...vampireAttributes, mental: { ...vampireAttributes.mental, [attr]: v } })} /></div>))}
                    </div>
                </div>
            </div>
            <div className="mb-4">
                <h3 className="text-center font-bold text-[#b91c1c] text-xl border-b border-gray-700 mb-2 font-fantasy tracking-widest">HABILIDADES</h3>
                <div className="grid grid-cols-3 gap-6 text-xs">
                    <div>
                        <h4 className="text-center text-gray-400 mb-1 font-bold">Talentos</h4>
                        {Object.keys(vampireAbilities.talents).map(ab => (<div key={ab} className="flex justify-between items-center mb-1"><span>{ab}</span><DotRating value={vampireAbilities.talents[ab]} onChange={(v) => setVampireAbilities({ ...vampireAbilities, talents: { ...vampireAbilities.talents, [ab]: v } })} /></div>))}
                    </div>
                    <div>
                        <h4 className="text-center text-gray-400 mb-1 font-bold">Perícias</h4>
                        {Object.keys(vampireAbilities.skills).map(ab => (<div key={ab} className="flex justify-between items-center mb-1"><span>{ab}</span><DotRating value={vampireAbilities.skills[ab]} onChange={(v) => setVampireAbilities({ ...vampireAbilities, skills: { ...vampireAbilities.skills, [ab]: v } })} /></div>))}
                    </div>
                    <div>
                        <h4 className="text-center text-gray-400 mb-1 font-bold">Conhecimentos</h4>
                        {Object.keys(vampireAbilities.knowledges).map(ab => (<div key={ab} className="flex justify-between items-center mb-1"><span>{ab}</span><DotRating value={vampireAbilities.knowledges[ab]} onChange={(v) => setVampireAbilities({ ...vampireAbilities, knowledges: { ...vampireAbilities.knowledges, [ab]: v } })} /></div>))}
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-6 text-sm border-t border-gray-700 pt-2 mb-8">
                <div>
                    <h4 className="text-center text-[#b91c1c] font-bold mb-1">DISCIPLINAS</h4>
                    {disciplines.map((d, idx) => (<div key={idx} className="flex justify-between items-center mb-1"><input type="text" value={d.name} onChange={(e) => { const newD = [...disciplines]; newD[idx].name = e.target.value; setDisciplines(newD); }} placeholder="Disciplina" className="bg-transparent border-b border-gray-800 text-xs w-24 focus:outline-none" /><DotRating value={d.val} onChange={(v) => { const newD = [...disciplines]; newD[idx].val = v; setDisciplines(newD); }} /></div>))}
                    <button onClick={() => setDisciplines([...disciplines, { name: "", val: 1 }])} className="text-xs text-gray-500 hover:text-white mt-1 w-full text-center">+ Adicionar</button>
                </div>
                <div>
                    <h4 className="text-center text-[#b91c1c] font-bold mb-1">VIRTUDES</h4>
                    <div className="flex justify-between items-center mb-1"><span>Consciência</span><DotRating value={virtues.Conscience} onChange={v => setVirtues({ ...virtues, Conscience: v })} /></div>
                    <div className="flex justify-between items-center mb-1"><span>Autocontrole</span><DotRating value={virtues.SelfControl} onChange={v => setVirtues({ ...virtues, SelfControl: v })} /></div>
                    <div className="flex justify-between items-center mb-1"><span>Coragem</span><DotRating value={virtues.Courage} onChange={v => setVirtues({ ...virtues, Courage: v })} /></div>
                    <div className="mt-4 text-center">
                        <h5 className="font-bold text-gray-400 text-xs uppercase">Humanidade</h5>
                        <div className="flex justify-center mt-1"><DotRating value={humanity} max={10} onChange={setHumanity} /></div>
                    </div>
                </div>
                <div className="flex flex-col items-center">
                    <h4 className="text-center text-[#b91c1c] font-bold mb-1">FORÇA DE VONTADE</h4>
                    <div className="mb-4"><DotRating value={willpower} max={10} onChange={setWillpower} /><div className="flex gap-1 justify-center mt-1">{Array.from({ length: 10 }).map((_, i) => (<div key={i} className="w-3 h-3 border border-white/30 cursor-pointer" onClick={() => { }} />))}</div></div>
                    <h4 className="text-center text-[#b91c1c] font-bold mb-1">SANGUE ({bloodPool}/20)</h4>
                    <input type="range" min="0" max="20" value={bloodPool} onChange={e => setBloodPool(parseInt(e.target.value))} className="w-full accent-red-700 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                </div>
            </div>
        </div>
    );

    const renderGurps = () => (
        <div style={{
            display: 'flex', flexDirection: 'column', minHeight: '100%',
            fontFamily: "'Times New Roman', serif", color: '#333',
            backgroundColor: '#fdf6e3', padding: '1rem', borderRadius: '8px',
            border: '2px solid #555'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '2px solid #555', paddingBottom: '0.5rem' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{name || "Personagem"}</div>
                    <div className="text-xs uppercase text-gray-600">Name</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem' }}>{gurpsPoints.total} pts</div>
                    <div className="text-xs uppercase text-gray-600">Total Points</div>
                </div>
            </div>

            {/* Attributes */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem', backgroundColor: '#e2dccc', padding: '1rem', border: '1px solid #aaa' }}>
                {Object.keys(gurpsAttributes).map(attr => (
                    <div key={attr} style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{attr}</div>
                        <input
                            type="number" value={gurpsAttributes[attr as keyof typeof gurpsAttributes]}
                            onChange={e => setGurpsAttributes({ ...gurpsAttributes, [attr]: parseInt(e.target.value) || 10 })}
                            style={{ width: '3rem', fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center', border: '1px solid #555', backgroundColor: '#fff' }}
                        />
                    </div>
                ))}
            </div>

            {/* Secondary Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginBottom: '1.5rem' }}>
                <div style={{ border: '1px solid #aaa', padding: '0.5rem', backgroundColor: '#fff' }}>
                    <h4 style={{ fontWeight: 'bold', borderBottom: '1px solid #ccc', marginBottom: '0.5rem' }}>Vitality</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <span>HP (Hit Points)</span>
                        <span style={{ fontWeight: 'bold' }}>{gurpsSecondary.HP}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>FP (Fatigue)</span>
                        <span style={{ fontWeight: 'bold' }}>{gurpsSecondary.FP}</span>
                    </div>
                </div>
                <div style={{ border: '1px solid #aaa', padding: '0.5rem', backgroundColor: '#fff' }}>
                    <h4 style={{ fontWeight: 'bold', borderBottom: '1px solid #ccc', marginBottom: '0.5rem' }}>Senses & Speed</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <span>Will</span>
                        <span style={{ fontWeight: 'bold' }}>{gurpsSecondary.Will}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <span>Perception</span>
                        <span style={{ fontWeight: 'bold' }}>{gurpsSecondary.Per}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <span>Basic Speed</span>
                        <span style={{ fontWeight: 'bold' }}>{gurpsSecondary.BasicSpeed}</span>
                    </div>
                </div>
            </div>

            {/* Lists */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ flex: 1, border: '1px solid #aaa', padding: '0.5rem', backgroundColor: '#fff' }}>
                        <h4 style={{ fontWeight: 'bold', backgroundColor: '#ddd', padding: '0.2rem' }}>Advantages & Perks</h4>
                        <textarea
                            value={gurpsAdvantages} onChange={e => setGurpsAdvantages(e.target.value)}
                            style={{ width: '100%', height: '100px', border: 'none', resize: 'vertical' }}
                            placeholder="List advantages..."
                        />
                    </div>
                    <div style={{ flex: 1, border: '1px solid #aaa', padding: '0.5rem', backgroundColor: '#fff' }}>
                        <h4 style={{ fontWeight: 'bold', backgroundColor: '#ddd', padding: '0.2rem' }}>Disadvantages & Quirks</h4>
                        <textarea
                            value={gurpsDisadvantages} onChange={e => setGurpsDisadvantages(e.target.value)}
                            style={{ width: '100%', height: '100px', border: 'none', resize: 'vertical' }}
                            placeholder="List disadvantages..."
                        />
                    </div>
                </div>
                <div style={{ flex: 1, border: '1px solid #aaa', padding: '0.5rem', backgroundColor: '#fff', display: 'flex', flexDirection: 'column' }}>
                    <h4 style={{ fontWeight: 'bold', backgroundColor: '#ddd', padding: '0.2rem' }}>Skills</h4>
                    <textarea
                        value={gurpsSkills} onChange={e => setGurpsSkills(e.target.value)}
                        style={{ width: '100%', flex: 1, border: 'none', resize: 'none' }}
                        placeholder="List skills (Name - Level)..."
                    />
                </div>
            </div>
        </div>
    );

    const renderDnD = () => (
        <div style={{ display: 'flex', gap: '2rem', height: '100%', fontFamily: 'Times New Roman, serif' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '80px' }}>
                    {Object.keys(stats).map(key => {
                        const mod = getModifier(stats[key]);
                        return (
                            <div key={key} style={{ backgroundColor: 'white', border: '2px solid #cbd5e1', borderRadius: '1rem', padding: '0.5rem 0', textAlign: 'center', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.6rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>{key}</span>
                                <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>{mod >= 0 ? `+${mod}` : mod}</span>
                                <div style={{ border: '1px solid #cbd5e1', borderRadius: '1rem', width: '36px', margin: '-5px auto 0', backgroundColor: 'white', zIndex: 1 }}>
                                    <input type="number" value={stats[key]} onChange={e => setStats({ ...stats, [key]: parseInt(e.target.value) || 10 })} style={{ width: '100%', textAlign: 'center', border: 'none', fontSize: '0.8rem', fontWeight: 'bold', color: '#334155', background: 'transparent' }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.75rem', color: '#334155', minWidth: '160px', border: '1px solid #cbd5e1', padding: '0.5rem', borderRadius: '0.5rem', backgroundColor: 'white' }}>
                    <div style={{ textAlign: 'center', fontWeight: 'bold', borderBottom: '1px solid #cbd5e1', marginBottom: '0.5rem' }}>Perícias</div>
                    {['Acrobacia (Des)', 'Arcanismo (Int)', 'Atletismo (For)', 'Atuação (Car)', 'Enganação (Car)', 'Furtividade (Des)', 'História (Int)', 'Intimidação (Car)', 'Intuição (Sab)', 'Investigação (Int)', 'Medicina (Sab)', 'Natureza (Int)', 'Percepção (Sab)', 'Persuasão (Car)', 'Religião (Int)', 'Sobrevivência (Sab)'].map(skill => (
                        <div key={skill} onClick={() => toggleProficiency(skill)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
                            <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '1px solid #94a3b8', backgroundColor: proficiencies.includes(skill) ? '#0f172a' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}></div>
                            <span style={{ fontWeight: proficiencies.includes(skill) ? 'bold' : 'normal' }}>{skill}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', border: '3px solid #b91c1c', overflow: 'hidden', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {RACES[race]?.image ? (<img src={RACES[race].image} alt={race} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />) : (<span style={{ fontSize: '2rem', color: '#cbd5e1' }}>?</span>)}
                    </div>
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ gridColumn: 'span 2', borderBottom: '1px solid #94a3b8' }}>
                            <input autoFocus type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome" style={{ width: '100%', border: 'none', fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a', padding: '0 0.5rem', background: 'transparent', fontFamily: 'Cinzel, serif' }} />
                            <label style={{ fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', paddingLeft: '0.5rem', letterSpacing: '0.05em' }}>Nome do Personagem</label>
                        </div>
                        <div style={{ borderBottom: '1px solid #94a3b8' }}>
                            <select value={charClass} onChange={e => handleClassChange(e.target.value)} style={{ width: '100%', border: 'none', fontSize: '0.9rem', color: '#0f172a', padding: '0.2rem', background: 'transparent', fontWeight: 'bold', fontFamily: 'Cinzel, serif' }}>
                                <option value="">Selecione Classe...</option>
                                {Object.keys(CLASSES).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <label style={{ fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', paddingLeft: '0.2rem', letterSpacing: '0.05em' }}>Classe</label>
                        </div>
                        <div style={{ borderBottom: '1px solid #94a3b8' }}>
                            <select value={race} onChange={e => handleRaceChange(e.target.value)} style={{ width: '100%', border: 'none', fontSize: '0.9rem', color: '#0f172a', padding: '0.2rem', background: 'transparent', fontWeight: 'bold', fontFamily: 'Cinzel, serif' }}>
                                <option value="">Selecione Raça...</option>
                                {Object.keys(RACES).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                            <label style={{ fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', paddingLeft: '0.2rem', letterSpacing: '0.05em' }}>Raça</label>
                        </div>
                        <div style={{ borderBottom: '1px solid #94a3b8', gridColumn: 'span 2' }}>
                            <input type="text" value={background} onChange={e => setBackground(e.target.value)} style={{ width: '100%', border: 'none', fontSize: '0.9rem', color: '#0f172a', padding: '0 0.2rem', background: 'transparent' }} />
                            <label style={{ fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', paddingLeft: '0.2rem', letterSpacing: '0.05em' }}>Antecedente</label>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', alignItems: 'center', padding: '1rem 0' }}>
                    <div style={{ position: 'relative', width: '80px', height: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)', clipPath: 'polygon(50% 0%, 100% 20%, 100% 80%, 50% 100%, 0% 80%, 0% 20%)', zIndex: 0, boxShadow: '0 4px 6px rgba(0,0,0,0.3)', border: '2px solid #475569' }}></div>
                        <div style={{ position: 'absolute', inset: '4px', background: '#fff', clipPath: 'polygon(50% 0%, 100% 20%, 100% 80%, 50% 100%, 0% 80%, 0% 20%)', zIndex: 1 }}></div>
                        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1e293b', fontFamily: 'Cinzel, serif' }}>{10 + getModifier(stats.des)}</div>
                            <div style={{ fontSize: '0.6rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>CA</div>
                        </div>
                    </div>
                    <div style={{ width: '70px', height: '70px', border: '2px double #94a3b8', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>{getModifier(stats.des) >= 0 ? `+${getModifier(stats.des)}` : getModifier(stats.des)}</div>
                        <div style={{ fontSize: '0.55rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Iniciativa</div>
                    </div>
                    <div style={{ width: '70px', height: '70px', border: '2px dashed #94a3b8', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#1e293b' }}>{RACES[race]?.speed || '9m'}</div>
                        <div style={{ fontSize: '0.55rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Desl.</div>
                    </div>
                    <div style={{ flex: 1, border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.5rem', textAlign: 'center', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Pontos de Vida Máximos</div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#b91c1c', fontFamily: 'Cinzel, serif' }}>{10 + getModifier(stats.con)}</div>
                    </div>
                </div>
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', border: '1px solid #cbd5e1', flex: 1, padding: '0.5rem', overflow: 'hidden' }}>
                    <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #cbd5e1' }}>
                                <th style={{ textAlign: 'left', padding: '0.5rem', color: '#64748b', fontSize: '0.6rem', textTransform: 'uppercase' }}>Nome</th>
                                <th style={{ padding: '0.5rem', color: '#64748b', fontSize: '0.6rem', textTransform: 'uppercase' }}>Bônus ATQ</th>
                                <th style={{ padding: '0.5rem', color: '#64748b', fontSize: '0.6rem', textTransform: 'uppercase' }}>Dano/Tipo</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr style={{ backgroundColor: '#f8fafc' }}>
                                <td style={{ padding: '0.5rem', fontWeight: 'bold', color: '#334155' }}>Espada Longa</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>+3</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>1d8+1 Cortante</td>
                            </tr>
                            <tr>
                                <td style={{ padding: '0.5rem', fontWeight: 'bold', color: '#334155' }}>Adaga</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>+3</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>1d4+1 Perfurante</td>
                            </tr>
                            <tr style={{ backgroundColor: '#f8fafc' }}>
                                <td style={{ padding: '0.5rem', fontWeight: 'bold', color: '#334155' }}>Desarmado</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>+3</td>
                                <td style={{ padding: '0.5rem', textAlign: 'center', color: '#334155' }}>1+1 Contundente</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderDefault = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: 'white' }}>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Nome do Personagem</label>
                <input autoFocus type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '0.8rem', backgroundColor: '#333', border: '1px solid #555', color: 'white', borderRadius: '0.5rem' }} />
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Classe / Arquétipo</label>
                <input type="text" value={charClass} onChange={e => setCharClass(e.target.value)} style={{ width: '100%', padding: '0.8rem', backgroundColor: '#333', border: '1px solid #555', color: 'white', borderRadius: '0.5rem' }} />
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Atributos</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {Object.keys(stats).map(key => (
                        <div key={key} style={{ backgroundColor: '#2a2a2a', padding: '0.5rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#888' }}>{key}</label>
                            <input type="number" value={stats[key]} onChange={e => setStats({ ...stats, [key]: parseInt(e.target.value) || 0 })} style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem' }} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
            <div style={{
                backgroundColor: system === 'D&D' ? '#f8fafc' : (system === 'Vampire' ? 'rgba(20, 0, 0, 0.95)' : (system === 'Cyberpunk' ? 'rgba(5, 5, 10, 0.95)' : (system === 'GURPS' ? '#fdf6e3' : '#1a1a1a'))),
                color: system === 'D&D' ? '#0f172a' : (system === 'Vampire' ? '#e5e5e5' : (system === 'Cyberpunk' ? '#00ff9d' : (system === 'GURPS' ? '#333' : 'white'))),
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '900px',
                height: '700px',
                maxWidth: '95%',
                maxHeight: '95vh',
                overflowY: 'auto',
                border: system === 'D&D' ? '1px solid #cbd5e1' : (system === 'Vampire' ? '2px solid #500' : (system === 'Cyberpunk' ? '2px solid #00ff9d' : (system === 'GURPS' ? '3px solid #555' : '2px solid #444'))),
                boxShadow: system === 'Cyberpunk' ? '0 0 50px rgba(0, 255, 157, 0.2)' : '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: `1px solid ${system === 'D&D' ? '#e2e8f0' : (system === 'Vampire' ? '#800' : (system === 'Cyberpunk' ? '#00ff9d' : (system === 'GURPS' ? '#555' : '#333')))}`, paddingBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: system === 'D&D' ? '#b91c1c' : (system === 'Vampire' ? '#e5e5e5' : (system === 'Cyberpunk' ? '#00ff9d' : (system === 'GURPS' ? '#000' : '#ffd700'))), fontFamily: system === 'D&D' ? 'serif' : (system === 'Vampire' ? 'Cinzel, serif' : (system === 'Cyberpunk' ? "'Courier New', monospace" : (system === 'GURPS' ? "'Times New Roman', serif" : 'sans-serif'))) }}>
                        {system === 'D&D' ? 'Dungeons & Dragons' : (system === 'Vampire' ? 'Vampire: The Masquerade' : (system === 'Cyberpunk' ? 'CYBERPUNK RED' : (system === 'GURPS' ? 'GURPS 4th Edition' : `Novo Personagem (${system})`)))}
                    </h2>
                    <button onClick={onCancel} style={{ color: system === 'Cyberpunk' ? '#00ff9d' : (system === 'GURPS' ? '#555' : '#888'), background: 'none', border: 'none', cursor: 'pointer' }}>
                        <X />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
                    {system === 'D&D' ? renderDnD() : (system === 'Vampire' ? renderVampire() : (system === 'Cyberpunk' ? renderCyberpunk() : (system === 'GURPS' ? renderGurps() : renderDefault())))}

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1rem', borderTop: `1px solid ${system === 'D&D' ? '#e2e8f0' : (system === 'Cyberpunk' ? '#00ff9d' : '#333')}` }}>
                        <button
                            type="button" onClick={onCancel}
                            style={{
                                flex: 1, padding: '1rem', cursor: 'pointer', borderRadius: '0.5rem',
                                backgroundColor: 'transparent',
                                border: `1px solid ${system === 'D&D' ? '#94a3b8' : (system === 'Cyberpunk' ? '#00ff9d' : '#555')}`,
                                color: system === 'D&D' ? '#64748b' : (system === 'Cyberpunk' ? '#00ff9d' : (system === 'GURPS' ? '#555' : '#aaa')),
                                fontWeight: 'bold'
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            style={{
                                flex: 2, padding: '1rem', cursor: 'pointer', borderRadius: '0.5rem',
                                backgroundColor: system === 'D&D' ? '#b91c1c' : (system === 'Vampire' ? '#880000' : (system === 'Cyberpunk' ? '#ff003c' : (system === 'GURPS' ? '#333' : '#ffd700'))),
                                border: 'none',
                                color: 'white', // Force white text for buttons
                                fontWeight: 'bold',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                boxShadow: system === 'Cyberpunk' ? '0 0 15px #ff003c' : 'none'
                            }}
                        >
                            <Save size={20} />
                            Criar Personagem
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewCharacterSheet;
