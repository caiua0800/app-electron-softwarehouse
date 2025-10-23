// src/pages/LoginPage.tsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Logo from "@/assets/logo.png";
import { authService } from "@/services/authService"; // 1. Importe o serviço

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("caiua@softwarehousecaiuademello.com.br"); // Valor padrão para facilitar
  const [password, setPassword] = useState("Caiua@2017"); // Valor padrão
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  // 2. Transforme a função em async
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); // Limpa erros anteriores
    try {
      // 3. Chame a API real
      await authService.login(email, password, rememberMe);
      console.log("eu tentei")
      navigate("/dashboard");
    } catch (err) {
      // 4. Trate o erro
      setError("Credenciais inválidas. Tente novamente.");
      console.error("Falha no login:", err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <img
            src={Logo}
            alt="Logo da Empresa"
            className="w-24 h-24 mx-auto mb-4"
          />
          <CardTitle className="text-2xl">Bem-vindo de volta!</CardTitle>
          <CardDescription>Acesse sua plataforma de demandas.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                {/* 5. Conecte os inputs ao estado */}
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <Label htmlFor="remember-me">Lembrar de mim</Label>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full">
                Entrar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
