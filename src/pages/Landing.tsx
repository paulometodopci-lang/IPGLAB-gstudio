import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { 
  LogIn, Mail, Lock, Chrome, MapPin, Phone, Globe, 
  Info, Heart, BookOpen, ShieldCheck, Sparkles,
  FileText, CheckCircle, ArrowRight
} from 'lucide-react';

export default function Landing() {
  const { user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !authLoading) {
      navigate('/dashboard');
    }
  }, [user, authLoading, navigate]);

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Por favor, digite seu e-mail primeiro.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
      setError('');
    } catch (err: any) {
      console.error('Reset error:', err);
      setError('Erro ao enviar e-mail de recuperação: ' + (err.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/dashboard');
    } catch (err: any) {
      setError('Erro ao entrar com Google: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const trimmedEmail = email.trim();
    console.log('Attempting login with:', trimmedEmail);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      console.log('Login successful');
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login error details:', err);
      // Firebase v9+ often returns 'auth/invalid-credential' for both wrong password and user not found
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('E-mail ou senha incorretos. Verifique seus dados ou cadastre-se.');
      } else if (err.code === 'auth/invalid-email') {
        setError('E-mail inválido.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Muitas tentativas sem sucesso. Sua conta pode ter sido temporariamente bloqueada. Tente novamente mais tarde.');
      } else {
        setError('Erro ao entrar: ' + (err.message || 'Erro desconhecido'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            IPG
          </div>
          <span className="text-xl font-semibold tracking-tight">Lab</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/signup" className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 transition-all shadow-sm">
            Criar Conta Grátis
          </Link>
        </div>
      </nav>

      {/* Hero & Login Section */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-24 grid lg:grid-cols-2 gap-16 items-center">
        
        {/* Left Side: Hero Text */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold mb-2 border border-primary-100">
            <Sparkles className="w-3.5 h-3.5" />
            Inteligência Artificial para Cultura
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-stone-900 leading-[1.1] tracking-tight">
            Elabore projetos culturais com a <span className="text-primary-600 italic">inteligência</span> do IPG Lab
          </h1>
          <p className="text-xl text-stone-600 leading-relaxed max-w-lg">
            A plataforma definitiva para transformar suas ideias em projetos aprovados. 
            Desenvolvida pelo Instituto Pedra Goiana para fortalecer a cultura em Goiás.
          </p>
          
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm">Fiel aos Editais</h3>
                <p className="text-xs text-stone-500 mt-1">Formulários oficiais integrados.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm">Foco em Goiás</h3>
                <p className="text-xs text-stone-500 mt-1">Apoio local especializado.</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md mx-auto bg-white rounded-[2.5rem] shadow-2xl border border-stone-200 p-10 lg:p-12"
        >
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Acesse a Plataforma</h2>
            <p className="text-stone-500 mt-2 text-sm">Comece a elaborar seu próximo projeto hoje.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          {resetSent && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm rounded-xl">
              E-mail de recuperação enviado! Verifique sua caixa de entrada.
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest">Senha</label>
                <button 
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-bold text-primary-600 hover:underline"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Entrando...' : (
                <>
                  <LogIn className="w-5 h-5" />
                  Entrar
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
              <span className="px-4 bg-white text-stone-400">Ou</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white border border-stone-200 text-stone-700 py-4 rounded-2xl font-bold hover:bg-stone-50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-sm"
          >
            <Chrome className="w-5 h-5 text-red-500" />
            Entrar com Google
          </button>

          <p className="text-center mt-10 text-sm text-stone-500">
            Não tem uma conta?{' '}
            <Link to="/signup" className="text-primary-600 font-bold hover:underline">
              Cadastre-se grátis
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Features Grid */}
      <section id="como-funciona" className="bg-white py-24 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <FileText className="w-6 h-6 text-primary-600" />,
                title: "Análise de Editais",
                desc: "Extração automática de critérios e requisitos técnicos."
              },
              {
                icon: <Sparkles className="w-6 h-6 text-primary-600" />,
                title: "Assistente IA",
                desc: "Chat guiado em etapas para construir seu projeto passo a passo."
              },
              {
                icon: <CheckCircle className="w-6 h-6 text-primary-600" />,
                title: "Conformidade",
                desc: "Score de alinhamento com as exigências do edital."
              },
              {
                icon: <ArrowRight className="w-6 h-6 text-primary-600" />,
                title: "Exportação",
                desc: "Gere arquivos Word e PDF formatados conforme o edital."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl border border-stone-100 bg-stone-50/50 hover:border-primary-100 hover:bg-white transition-all group"
              >
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-stone-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About IPG Section */}
      <section className="bg-stone-50 py-24">
        <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-xs font-bold uppercase tracking-widest">
              <Info className="w-4 h-4" /> Sobre o IPG
            </div>
            <h2 className="text-4xl font-black text-stone-900 tracking-tight">Instituto Pedra Goiana</h2>
            <p className="text-lg text-stone-600 leading-relaxed">
              O Instituto Pedra Goiana (IPG) promove, preserva e difunde atividades culturais, educacionais e de memória no Estado de Goiás e no patrimônio cultural brasileiro.
            </p>
            <p className="text-stone-600 leading-relaxed">
              Nossa missão é fortalecer a identidade cultural goiana através do apoio técnico e criativo a artistas, produtores e gestores culturais. O IPG Lab é o braço tecnológico dessa missão, democratizando o acesso a editais e recursos públicos.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <div className="px-6 py-4 bg-white rounded-2xl border border-stone-100 flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-primary-600" />
                <span className="font-bold text-stone-900">Educação</span>
              </div>
              <div className="px-6 py-4 bg-white rounded-2xl border border-stone-100 flex items-center gap-3">
                <Heart className="w-6 h-6 text-primary-600" />
                <span className="font-bold text-stone-900">Cultura</span>
              </div>
              <div className="px-6 py-4 bg-white rounded-2xl border border-stone-100 flex items-center gap-3">
                <Globe className="w-6 h-6 text-primary-600" />
                <span className="font-bold text-stone-900">Memória</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center">
            <img 
              src="https://storage.googleapis.com/gpt-engineer-file-uploads/khRRljxgzSZ1OprFjlOFATjO3B23/social-images/social-1773698894638-LOGOMARCA_IPG.webp" 
              alt="Instituto Pedra Goiana Logo" 
              className="max-w-full h-auto"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12">
          <div className="space-y-6">
            <div className="text-3xl font-black italic">IPG Lab</div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Uma iniciativa do Instituto Pedra Goiana para impulsionar a economia criativa e o patrimônio cultural de Goiás.
            </p>
          </div>
          
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500">Contatos</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-stone-300">
                <MapPin className="w-5 h-5 text-primary-400" />
                <span className="text-sm">Rua Cooperativa, 11, Vila Serra Dourada, Goiás - GO</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <Globe className="w-5 h-5 text-primary-400" />
                <a href="https://institutopedragoiana.com.br" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-white transition-colors">
                  institutopedragoiana.com.br
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500">Plataforma</h4>
            <div className="flex gap-4">
              <Link to="/signup" className="text-sm text-stone-300 hover:text-white transition-colors">Cadastre-se</Link>
              <Link to="/" className="text-sm text-stone-300 hover:text-white transition-colors">Login</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-stone-800 text-center text-stone-500 text-xs">
          © 2026 Instituto Pedra Goiana. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
