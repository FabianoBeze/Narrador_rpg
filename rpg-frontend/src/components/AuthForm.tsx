// c:\Users\User\Desktop\RPG_com_IA\rpg-frontend\src\components\AuthForm.tsx
import React, { useState } from 'react';
import axios from 'axios';

interface AuthFormProps {
    onAuthSuccess: () => void; // Callback para quando a autenticação for bem-sucedida
}

const AuthForm: React.FC<AuthFormProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        try {
            const url = isLogin ? '/auth/login/' : '/auth/register/';
            const response = await axios.post(url, { username, password });

            if (response.status === 200 || response.status === 201) {
                setMessage(response.data.message);
                if (isLogin) {
                    // Se for login, chama o callback de sucesso
                    onAuthSuccess();
                } else {
                    // Se for registro, pode redirecionar para o login ou apenas mostrar mensagem
                    setIsLogin(true); // Após registrar, sugere ir para o login
                }
            }
        } catch (err) {
            if (axios.isAxiosError(err) && err.response) {
                setError(err.response.data.error || 'Ocorreu um erro.');
            } else {
                setError('Ocorreu um erro inesperado.');
            }
        }
    };

    return (
         <div className="relative flex flex-col items-center justify-center min-h-screen w-screen text-white bg-cover bg-center" style={{ backgroundImage: "url('/imagem.png')" }}>
             <div className="absolute inset-0 bg-black/50"></div> {/* Overlay para escurecer a imagem de fundo */}
             <div className="relative z-10 bg-gray-800/75 p-8 rounded-lg shadow-lg w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-6 text-center">
                    {isLogin ? 'Login' : 'Registrar'}
                </h2>
                {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                {message && <p className="text-green-500 text-center mb-4">{message}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-300">
                            Nome de Usuário
                        </label>
                        <input
                            type="text"
                            id="username"
                            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                            Senha
                        </label>
                        <input
                            type="password"
                            id="password"
                            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        {isLogin ? 'Entrar' : 'Criar Conta'}
                    </button>
                </form>
                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-indigo-400 hover:text-indigo-300 text-sm"
                    >
                        {isLogin ? 'Não tem uma conta? Registre-se' : 'Já tem uma conta? Faça login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthForm;