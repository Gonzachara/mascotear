import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { FiLock, FiUser, FiMail } from "react-icons/fi";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loginWithGoogle, isLoginLoading, isGoogleLoginLoading } = useAuth();
  const [_, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!username || !password) {
      setError("Por favor ingresa nombre de usuario y contraseña");
      return;
    }
    
    try {
      await login({ username, password });
      navigate("/profile");
    } catch (err: any) {
      setError(err.message || "Error al iniciar sesión");
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    try {
      await loginWithGoogle();
      navigate("/profile");
    } catch (err: any) {
      setError(err.message || "Error al iniciar sesión con Google");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center p-4">
      <div className="max-w-md mx-auto w-full">
        <div className="text-center mb-6">
          <h1 className="font-heading font-bold text-2xl mb-2">Iniciar sesión</h1>
          <p className="text-gray-500">Bienvenido de vuelta a Mascotear</p>
        </div>
        
        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Usuario</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingresa tu nombre de usuario"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input 
                type="checkbox" 
                id="remember" 
                className="w-4 h-4 text-primary border-gray-300 rounded"
              />
              <label htmlFor="remember" className="ml-2 text-sm text-gray-600">
                Recordarme
              </label>
            </div>
            <a href="#" className="text-sm text-primary">
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-primary text-white font-medium py-3 rounded-lg disabled:opacity-70"
            disabled={isLoginLoading}
          >
            {isLoginLoading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>
        
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            ¿No tienes una cuenta? {" "}
            <Link href="/register">
              <a className="text-primary font-medium">
                Regístrate
              </a>
            </Link>
          </p>
        </div>
        
        <div className="mt-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                O continúa con
              </span>
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button 
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoginLoading}
              className="flex justify-center items-center py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-70"
            >
              <i className="ri-google-fill mr-2 text-[#DB4437]"></i>
              <span className="text-sm font-medium">
                {isGoogleLoginLoading ? "Cargando..." : "Google"}
              </span>
            </button>
            <button 
              type="button"
              className="flex justify-center items-center py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50"
              disabled
            >
              <i className="ri-facebook-fill mr-2 text-[#1877F2]"></i>
              <span className="text-sm font-medium">Facebook</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}