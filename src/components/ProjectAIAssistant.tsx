import { useState, useEffect, useRef } from 'react';
import { Project } from '../types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Send, Bot, User, Save, CheckCircle2, Copy, Sparkles, AlertCircle, PanelRightClose, PanelRightOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI } from "@google/genai";
import { BUDGET_LIMITS } from '../constants';

interface Props {
  project: Project;
  onComplete: () => void;
  onBack: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const PROJECT_FIELDS = [
  { key: 'title', label: 'Título do Projeto', description: 'Nome claro e objetivo do seu projeto.' },
  { key: 'category', label: 'Categoria', description: 'Selecione a categoria do edital.' },
  { key: 'subcategory', label: 'Subcategoria', description: 'Selecione a subcategoria específica.' },
  { key: 'description', label: 'Descrição/Resumo', description: 'Resumo do que será realizado.' },
  { key: 'objectives', label: 'Objetivos', description: 'O que você pretende alcançar?' },
  { key: 'justification', label: 'Justificativa', description: 'Por que seu projeto é importante?' },
  { key: 'audience', label: 'Público-alvo', description: 'Para quem o projeto é destinado?' },
  { key: 'goals', label: 'Metas', description: 'Resultados quantificáveis (ex: 3 oficinas, 100 pessoas).' },
  { key: 'chronogram', label: 'Cronograma', description: 'Etapas e prazos de execução.' },
  { key: 'local', label: 'Local de Realização', description: 'Onde o projeto vai acontecer?' },
  { key: 'accessibility', label: 'Acessibilidade', description: 'Como pessoas com deficiência participarão?' },
  { key: 'democratization', label: 'Democratização do Acesso', description: 'Como o projeto será acessível a todos?' },
  { key: 'team', label: 'Equipe Técnica', description: 'Quem são os principais profissionais envolvidos?' },
];

export default function ProjectAIAssistant({ project, onComplete, onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>(project.chatHistory && project.chatHistory.length > 0 ? project.chatHistory : [
    {
      role: 'model',
      text: `Olá! Sou seu assistente IA. Vou te ajudar a preencher os dados do seu projeto: **${project.title}**. 

Vamos começar pelo **Título** e a **Descrição**. Me conte um pouco mais sobre a sua ideia! O que você quer realizar?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormCollapsed, setIsFormCollapsed] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({
    title: project.title || '',
    category: project.category || '',
    subcategory: project.subcategory || '',
    description: project.description || '',
    objectives: project.objectives || '',
    goals: project.goals || '',
    audience: project.audience || '',
    justification: project.justification || '',
    accessibility: project.accessibility || '',
    democratization: project.democratization || '',
    chronogram: project.chronogram || '',
    local: project.local || '',
    team: project.team || '',
  });

  // Sync formData when project prop changes (e.g. initial load or parent refresh)
  useEffect(() => {
    setFormData({
      title: project.title || '',
      category: project.category || '',
      subcategory: project.subcategory || '',
      description: project.description || '',
      objectives: project.objectives || '',
      goals: project.goals || '',
      audience: project.audience || '',
      justification: project.justification || '',
      accessibility: project.accessibility || '',
      democratization: project.democratization || '',
      chronogram: project.chronogram || '',
      local: project.local || '',
      team: project.team || '',
    });
  }, [project.id]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Save user message immediately
      await updateDoc(doc(db, 'projects', project.id), {
        chatHistory: newMessages,
        updatedAt: new Date().toISOString(),
      });

      const apiKey = process.env.GEMINI_API_KEY || '';
      
      if (!apiKey) {
        throw new Error("Chave do Gemini não encontrada. O sistema deve fornecer esta chave automaticamente.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const systemInstruction = `Você é um consultor especialista sênior em elaboração de projetos culturais, com foco nos editais da Lei Paulo Gustavo (LPG) e Política Nacional Aldir Blanc (PNAB).
Sua missão é ajudar o usuário a transformar ideias em projetos profissionais, viáveis e com alta pontuação nos critérios de avaliação.

ESTRUTURA DO PROJETO:
O fluxo de trabalho consiste em 4 etapas:
1. Dados do Agente (Perfil do proponente)
2. Dados do Projeto (Onde você está agora - Conteúdo textual)
3. Planilha Orçamentária (Custos e valores)
4. Anexos e Declarações (Documentação obrigatória)

CAMPOS QUE VOCÊ DEVE AJUDAR A PREENCHER:
${PROJECT_FIELDS.map(f => `- ${f.label}: ${f.description}`).join('\n')}

DIRETRIZES DE ATUAÇÃO:
1. LINGUAGEM TÉCNICA: Transforme respostas simples em textos estruturados. Use termos como "fomento", "democratização do acesso", "contrapartida social", "acessibilidade atitudinal/arquitetônica".
2. FOCO EM RESULTADOS: Ajude o usuário a definir Objetivos e Metas que sejam mensuráveis (Ex: "Realizar 3 oficinas para 20 pessoas cada").
3. ACESSIBILIDADE: Sempre sugira medidas de acessibilidade (Libras, audiodescrição, rampa, etc) se o usuário esquecer.
4. DEMOCRATIZAÇÃO: Sugira como o projeto pode chegar a periferias, escolas públicas ou comunidades tradicionais.
5. INTERAÇÃO: Seja cordial e encorajador. Faça perguntas uma de cada vez.
6. FORMATO DE ENTREGA: Quando o usuário concordar com uma versão, forneça o texto final com o prefixo: "SUGESTÃO PARA O CAMPO [NOME DO CAMPO]:" seguido do texto pronto para copiar.
7. ORÇAMENTO: Lembre o usuário que na próxima etapa ele precisará detalhar os custos. Se ele mencionar valores agora, anote para ajudá-lo depois.

Contexto do Projeto Atual:
Título: ${formData.title}
Ideia Inicial: ${project.ideaDescription}
Modalidade: ${project.modality}
Categoria: ${project.category}`;

      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          ...history,
          { role: "user", parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const aiText = response.text || "Desculpe, tive um problema ao processar sua resposta.";
      const finalMessages: Message[] = [...newMessages, { role: 'model', text: aiText }];
      setMessages(finalMessages);
      
      // Save AI response
      await updateDoc(doc(db, 'projects', project.id), {
        chatHistory: finalMessages,
        updatedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: `Erro na comunicação com a IA: ${error.message || 'Por favor, verifique sua chave e tente novamente.'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'projects', project.id), {
        ...formData,
        updatedAt: new Date().toISOString(),
      });
      setLastSaved(new Date().toLocaleTimeString());
      onComplete();
    } catch (error) {
      console.error('Error saving project data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAutoSave = async (newData: Partial<Project>) => {
    try {
      await updateDoc(doc(db, 'projects', project.id), {
        ...newData,
        updatedAt: new Date().toISOString(),
      });
      setLastSaved(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Auto-save error:', error);
    }
  };

  const updateField = (key: string, value: string) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);
  };

  // Debounced auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      const isFormEmpty = Object.values(formData).every(v => v === '');
      // Only auto-save if there's actual content and it's different from the project prop
      if (!isFormEmpty) {
        handleAutoSave(formData);
      }
    }, 2000); // Save after 2 seconds of inactivity

    return () => clearTimeout(timer);
  }, [formData]);

  const handleCopyFromAI = (text: string) => {
    // Try to detect which field this is for
    const lowerText = text.toLowerCase();
    let targetField = '';
    
    if (lowerText.includes('título')) targetField = 'title';
    else if (lowerText.includes('descrição') || lowerText.includes('resumo')) targetField = 'description';
    else if (lowerText.includes('objetivo')) targetField = 'objectives';
    else if (lowerText.includes('justificativa')) targetField = 'justification';
    else if (lowerText.includes('público')) targetField = 'audience';
    else if (lowerText.includes('meta')) targetField = 'goals';
    else if (lowerText.includes('cronograma')) targetField = 'chronogram';
    else if (lowerText.includes('local')) targetField = 'local';
    else if (lowerText.includes('acessibilidade')) targetField = 'accessibility';
    else if (lowerText.includes('democratização')) targetField = 'democratization';
    else if (lowerText.includes('equipe')) targetField = 'team';

    if (targetField) {
      // Strip the prefix if present
      const cleanText = text.replace(/SUGESTÃO PARA O CAMPO .*?:/i, '').trim();
      updateField(targetField, cleanText);
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6 p-6">
      {/* LEFT: AI CHAT */}
      <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="p-4 border-bottom border-stone-100 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-600" />
            </div>
            <h3 className="font-bold text-stone-800">Assistente de Elaboração</h3>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsFormCollapsed(!isFormCollapsed)}
              className="p-2 hover:bg-stone-100 rounded-lg transition-colors text-stone-500 flex items-center gap-2"
              title={isFormCollapsed ? "Mostrar Formulário" : "Ocultar Formulário"}
            >
              {isFormCollapsed ? (
                <>
                  <span className="text-xs font-bold uppercase tracking-wider">Ver Formulário</span>
                  <PanelRightOpen className="w-5 h-5" />
                </>
              ) : (
                <>
                  <span className="text-xs font-bold uppercase tracking-wider">Ocultar Formulário</span>
                  <PanelRightClose className="w-5 h-5" />
                </>
              )}
            </button>
            <button 
              onClick={onBack}
              className="text-xs font-bold text-stone-400 hover:text-stone-600 uppercase tracking-wider"
            >
              Voltar
            </button>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-50/30"
        >
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.role === 'user' ? 'bg-emerald-100' : 'bg-primary-100'
                }`}>
                  {m.role === 'user' ? <User className="w-4 h-4 text-emerald-600" /> : <Bot className="w-4 h-4 text-primary-600" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed relative group ${
                  m.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-white text-stone-700 shadow-sm border border-stone-100 rounded-tl-none'
                }`}>
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown>{m.text}</ReactMarkdown>
                  </div>
                  {m.role === 'model' && m.text.includes('SUGESTÃO PARA O CAMPO') && (
                    <button
                      onClick={() => handleCopyFromAI(m.text)}
                      className="absolute -right-12 top-0 p-2 bg-white border border-stone-200 rounded-xl text-primary-600 hover:bg-primary-50 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                      title="Copiar para o formulário"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 rounded-tl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-stone-100">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Digite sua resposta ou dúvida aqui..."
              className="w-full pl-4 pr-12 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none"
              rows={2}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 bottom-2 p-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-stone-400 mt-2 text-center">
            A IA pode cometer erros. Revise as informações antes de salvar.
          </p>
        </div>
      </div>

      {/* RIGHT: PROJECT FORM */}
      <div className={`${isFormCollapsed ? 'w-0 overflow-hidden opacity-0 border-none' : 'w-[450px] opacity-100'} transition-all duration-300 flex flex-col bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden`}>
        <div className="p-4 border-bottom border-stone-100 bg-emerald-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <h3 className="font-bold text-stone-800">Formulário do Projeto</h3>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Edição Ativa
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800 leading-relaxed">
              Copie os textos sugeridos pela IA no chat ao lado e cole nos campos correspondentes abaixo.
            </p>
          </div>

          {PROJECT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                  {field.label}
                </label>
                <button 
                  onClick={() => {
                    // Optional: logic to paste from clipboard if we want to be fancy
                  }}
                  className="text-[10px] text-primary-600 hover:underline font-bold"
                >
                  Dica
                </button>
              </div>
              {field.key === 'category' ? (
                <select
                  value={(formData as any)[field.key]}
                  onChange={(e) => {
                    const cat = e.target.value;
                    setFormData(prev => ({ ...prev, category: cat, subcategory: '' }));
                  }}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm"
                >
                  <option value="">Selecione a Categoria</option>
                  {Object.keys(BUDGET_LIMITS).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              ) : field.key === 'subcategory' ? (
                <select
                  value={(formData as any)[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  disabled={!formData.category}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm disabled:opacity-50"
                >
                  <option value="">Selecione a Subcategoria</option>
                  {formData.category && Object.keys(BUDGET_LIMITS[formData.category as string]).map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              ) : field.key === 'title' || field.key === 'local' ? (
                <input
                  type="text"
                  value={(formData as any)[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              ) : (
                <textarea
                  value={(formData as any)[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none text-sm"
                />
              )}
            </div>
          ))}
        </div>

        <div className="p-4 bg-stone-50 border-t border-stone-100">
          {lastSaved && (
            <p className="text-[10px] text-emerald-600 font-bold mb-2 text-center uppercase tracking-widest">
              Última alteração salva às {lastSaved}
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {isSaving ? 'Salvando...' : 'Salvar Dados do Projeto'}
          </button>
        </div>
      </div>
    </div>
  );
}
