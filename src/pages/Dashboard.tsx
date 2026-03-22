import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Project, Edital } from '../types';
import { motion } from 'motion/react';
import { Plus, FileText, Trash2, Calendar, MapPin, DollarSign, LogOut, ExternalLink, User } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

import { seedEditais } from '../services/seed';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [editais, setEditais] = useState<Edital[]>([]);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        await seedEditais();
      } catch (err) {
        console.warn('Could not seed editais (likely permission issue):', err);
      }
      
      if (user) {
        try {
          const snapshot = await getDocs(collection(db, 'editais'));
          const editaisData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Edital));
          setEditais(editaisData);
        } catch (err) {
          console.error('Error fetching editais:', err);
        }
      }
    };
    init();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Listen to user projects
    const q = query(collection(db, 'projects'), where('userId', '==', user.uid));
    const unsubscribeProjects = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(projectsData);
    });

    return () => unsubscribeProjects();
  }, [user]);

  const handleCreateProject = async (edital: Edital) => {
    if (!user) return;
    
    // Check if profile is complete (basic check)
    if (!profile?.cpf || !profile?.phone) {
      if (window.confirm('Seu perfil está incompleto. Deseja completar agora para garantir a integridade dos formulários?')) {
        navigate('/profile');
        return;
      }
    }

    const newProject = {
      userId: user.uid,
      editalId: edital.id,
      title: `Projeto para ${edital.name}`,
      status: 'draft',
      conformityScore: 0,
      ideaDescription: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'projects'), newProject);
    navigate(`/project/${docRef.id}`);
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este projeto?')) {
      await deleteDoc(doc(db, 'projects', id));
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            IPG
          </div>
          <div>
            <h1 className="text-lg font-bold text-stone-900 leading-none">Dashboard</h1>
            <p className="text-xs text-stone-500 mt-1">Olá, {profile?.fullName || user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            className="flex items-center gap-2 px-4 py-2 text-stone-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all text-sm font-medium"
          >
            <User className="w-4 h-4" />
            Dados Cadastrais
          </Link>
          <button
            onClick={handleLogout}
            className="p-2 text-stone-400 hover:text-red-500 transition-colors"
            title="Sair"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Meus Projetos</h2>
          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="bg-primary-600 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-primary-700 transition-all shadow-md flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Projeto
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-stone-200 rounded-3xl p-20 text-center">
            <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="w-8 h-8 text-stone-300" />
            </div>
            <h3 className="text-xl font-semibold text-stone-900 mb-2">Nenhum projeto ainda</h3>
            <p className="text-stone-500 mb-8 max-w-sm mx-auto">
              Comece seu primeiro projeto cultural selecionando um edital disponível.
            </p>
            <button
              onClick={() => setIsNewProjectModalOpen(true)}
              className="text-primary-600 font-semibold hover:underline"
            >
              Ver editais abertos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <motion.div
                key={project.id}
                layoutId={project.id}
                className="bg-white border border-stone-200 rounded-3xl p-6 hover:shadow-lg transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    project.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {project.status === 'draft' ? 'Rascunho' : project.status}
                  </span>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    className="p-2 text-stone-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-xl font-bold mb-2 line-clamp-1">{project.title}</h3>
                <p className="text-stone-400 text-xs mb-6">
                  Atualizado em {new Date(project.updatedAt).toLocaleDateString()}
                </p>
                <button
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="w-full bg-stone-900 text-white py-3 rounded-xl font-medium hover:bg-stone-800 transition-all"
                >
                  Continuar Elaboração
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* New Project Modal (Editais List) */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-8 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Selecionar Edital</h2>
                <p className="text-stone-500 text-sm">Escolha o edital para o qual deseja elaborar seu projeto.</p>
              </div>
              <button
                onClick={() => setIsNewProjectModalOpen(false)}
                className="text-stone-400 hover:text-stone-900 transition-colors"
              >
                Fechar
              </button>
            </div>
            <div className="p-8 overflow-y-auto flex-1 space-y-4">
              {editais.length === 0 ? (
                <div className="text-center py-12 text-stone-400">
                  Nenhum edital cadastrado no momento.
                </div>
              ) : (
                editais.map((edital) => (
                  <div
                    key={edital.id}
                    className="border border-stone-200 rounded-2xl p-6 hover:border-primary-600 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-[10px] font-bold rounded uppercase">
                          {edital.instrumentType}
                        </span>
                        <span className="text-stone-400 text-xs flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {edital.state}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold mb-1">{edital.name}</h4>
                      <p className="text-stone-500 text-sm line-clamp-2 mb-4">{edital.description}</p>
                      <div className="flex items-center gap-4 text-xs text-stone-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Prazo: {new Date(edital.deadline).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" /> Até R$ {edital.maxBudget.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 min-w-[140px]">
                      <button
                        onClick={() => handleCreateProject(edital)}
                        className="bg-primary-600 text-white py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-all text-sm"
                      >
                        Iniciar Projeto
                      </button>
                      {edital.pdfUrl && (
                        <a
                          href={edital.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-stone-400 hover:text-stone-900 text-xs flex items-center justify-center gap-1"
                        >
                          Ver Edital Original <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
