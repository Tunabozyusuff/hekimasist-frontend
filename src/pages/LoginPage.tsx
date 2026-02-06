import { LoginForm } from "@/components/login-form"
import axios from "axios";

interface LoginPageProps {
  onLoginSuccess: (fullName: string) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  
  const handleLoginAttempt = async (tcNo: string, password: string) => {
    // Backend'e POST isteği: { tcNo, password }
    // NOT: Backend update edilecek ve artık { tcNo, password } bekleyecek.
    const response = await axios.post("/api/auth/login", { 
      tcNo, 
      password 
    });

    // Backend Response Beklentisi:
    // { 
    //   "token": "eyJhbG...",
    //   "firstName": "Ahmet",
    //   "lastName": "Yılmaz"
    // }
    const data = response.data;
    
    // Eğer backend eski usül sadece string token dönüyorsa fallback yapıyoruz:
    const token = typeof data === 'string' ? data : data.token;
    const firstName = data.firstName || "Doktor";
    const lastName = data.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim();

    if (token) {
      // GÜVENLİK: Token sadece sessionStorage'da saklanır.
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("userDisplayName", fullName);
      
      // Axios default header ayarla
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // İşlem başarılı, App seviyesine bildir (Ekranda görünecek ismi yolla)
      onLoginSuccess(fullName);
    } else {
      throw new Error("Token alınamadı.");
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex justify-center mb-4">
        <img src="/src/assets/tek_hekimasist.svg" alt="HekimAsist Logo" className="h-10" />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <LoginForm onLoginAttempt={handleLoginAttempt} />
      </div>
    </div>
  )
}
