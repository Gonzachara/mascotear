import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [location, setLocation] = useState("Buenos Aires, Argentina");
  const [error, setError] = useState("");
  const { register, isRegisterLoading } = useAuth();
  const [_, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!username || !email || !password || !confirmPassword) {
      setError("Por favor completa todos los campos");
      return;
    }
    
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    
    try {
      await register({ username, email, password, location });
      navigate("/profile");
    } catch (err: any) {
      setError(err.message || "Error al registrarse");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center p-4">
      <div className="max-w-md mx-auto w-full">
        <div className="text-center mb-6">
          <h1 className="font-heading font-bold text-2xl mb-2">Crear cuenta</h1>
          <p className="text-gray-500">Únete a la comunidad de mascotas de Argentina</p>
        </div>
        
        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre de usuario</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingresa un nombre de usuario"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu correo electrónico"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crea una contraseña"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Confirmar contraseña</label>
            <input 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirma tu contraseña"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Ubicación</label>
            <div className="relative">
              <select 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm appearance-none"
              >
                <option value="Buenos Aires, Argentina">Buenos Aires</option>
                <option value="Córdoba, Argentina">Córdoba</option>
                <option value="Rosario, Argentina">Rosario</option>
                <option value="Mendoza, Argentina">Mendoza</option>
                <option value="Tucumán, Argentina">Tucumán</option>
                <option value="Mar del Plata, Argentina">Mar del Plata</option>
                <option value="Salta, Argentina">Salta</option>
                <option value="La Plata, Argentina">La Plata</option>
              </select>
              <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>
          
          <div className="flex items-center">
            <input 
              type="checkbox" 
              id="terms" 
              className="w-4 h-4 text-primary border-gray-300 rounded"
            />
            <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
              Acepto los <a href="#" className="text-primary">términos y condiciones</a>
            </label>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-primary text-white font-medium py-3 rounded-lg disabled:opacity-70"
            disabled={isRegisterLoading}
          >
            {isRegisterLoading ? "Registrando..." : "Registrarse"}
          </button>
        </form>
        
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            ¿Ya tienes una cuenta? {" "}
            <Link href="/login">
              <a className="text-primary font-medium">
                Inicia sesión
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
                O regístrate con
              </span>
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button className="flex justify-center items-center py-2.5 border border-gray-200 rounded-lg">
              <i className="ri-google-fill mr-2 text-[#DB4437]"></i>
              <span className="text-sm font-medium">Google</span>
            </button>
            <button className="flex justify-center items-center py-2.5 border border-gray-200 rounded-lg">
              <i className="ri-facebook-fill mr-2 text-[#1877F2]"></i>
              <span className="text-sm font-medium">Facebook</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}