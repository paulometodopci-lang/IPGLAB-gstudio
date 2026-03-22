import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Project, Edital } from '../types';
import { ChevronLeft, ChevronRight, CheckCircle2, FileDown, Layout, User, Sparkles, DollarSign, Paperclip } from 'lucide-react';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, ShadingType } from 'docx';
import RegistrationDataForm from '../components/RegistrationDataForm';
import ProjectAIAssistant from '../components/ProjectAIAssistant';
import { BudgetStep } from '../components/BudgetStep';
import { AnnexesStep } from '../components/AnnexesStep';

const STEPS = [
  { id: 'agent', name: 'Dados do(a) Agente Cultural', icon: User },
  { id: 'project', name: 'Dados do Projeto', icon: Sparkles },
  { id: 'budget', name: 'Planilha Orçamentária', icon: DollarSign },
  { id: 'annexes', name: 'Anexos de Declarações', icon: Paperclip },
];

export default function ProjectWizard() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [edital, setEdital] = useState<Edital | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const fetchProject = async () => {
    if (!id) return;
    const docSnap = await getDoc(doc(db, 'projects', id));
    if (docSnap.exists()) {
      const pData = { id: docSnap.id, ...docSnap.data() } as Project;
      setProject(pData);
      
      const eSnap = await getDoc(doc(db, 'editais', pData.editalId));
      if (eSnap.exists()) {
        setEdital({ id: eSnap.id, ...eSnap.data() } as Edital);
      }
    }
  };

  useEffect(() => {
    if (!id || !user) return;
    fetchProject();
  }, [id, user]);

  const handleExportDoc = async () => {
    if (!id || !user || !profile) return;

    // Fetch latest data before export
    const docSnap = await getDoc(doc(db, 'projects', id));
    if (!docSnap.exists()) return;
    
    const latestProject = { id: docSnap.id, ...docSnap.data() } as Project;
    const latestEditalSnap = await getDoc(doc(db, 'editais', latestProject.editalId));
    if (!latestEditalSnap.exists()) return;
    const latestEdital = { id: latestEditalSnap.id, ...latestEditalSnap.data() } as Edital;

    const docObj = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: 22,
            },
          },
        },
      },
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: profile.type === 'PJ' ? "ANEXO II – B" : "ANEXO II – A", bold: true, size: 28 }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "FORMULÁRIO DE INSCRIÇÃO", bold: true, size: 32 }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          
          // 1. Dados do Agente
          new Paragraph({
            children: [new TextRun({ text: `1. DADOS DO(A) AGENTE CULTURAL (${profile.type || 'PF'})`, bold: true, size: 24 })],
            shading: { fill: "E0E0E0", type: ShadingType.CLEAR, color: "auto" },
            spacing: { before: 200, after: 200 },
          }),
          new Paragraph({ children: [new TextRun({ text: "Nome Completo / Razão Social: ", bold: true }), new TextRun({ text: profile.fullName || "" })] }),
          new Paragraph({ children: [new TextRun({ text: `${profile.type === 'PJ' ? 'CNPJ' : 'CPF'}: `, bold: true }), new TextRun({ text: profile.cpf || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "E-mail: ", bold: true }), new TextRun({ text: profile.email || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Telefone: ", bold: true }), new TextRun({ text: profile.phone || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Endereço: ", bold: true }), new TextRun({ text: `${profile.address?.street || ""}, ${profile.address?.number || ""}, ${profile.address?.neighborhood || ""}, ${profile.address?.city || ""}-${profile.address?.state || ""}` })] }),
          new Paragraph({ text: "" }),
 
          // 2. Dados do Projeto
          new Paragraph({
            children: [new TextRun({ text: "2. DADOS DO PROJETO", bold: true, size: 24 })],
            shading: { fill: "E0E0E0", type: ShadingType.CLEAR, color: "auto" },
            spacing: { before: 200, after: 200 },
          }),
          new Paragraph({ children: [new TextRun({ text: "Título: ", bold: true }), new TextRun({ text: latestProject.title })] }),
          new Paragraph({ children: [new TextRun({ text: "Modalidade: ", bold: true }), new TextRun({ text: latestProject.modality || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Categoria: ", bold: true }), new TextRun({ text: latestProject.category || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Subcategoria: ", bold: true }), new TextRun({ text: latestProject.subcategory || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Descrição: ", bold: true }), new TextRun({ text: latestProject.description || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Objetivos: ", bold: true }), new TextRun({ text: latestProject.objectives || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Metas: ", bold: true }), new TextRun({ text: latestProject.goals || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Público-alvo: ", bold: true }), new TextRun({ text: latestProject.audience || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Justificativa: ", bold: true }), new TextRun({ text: latestProject.justification || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Acessibilidade: ", bold: true }), new TextRun({ text: latestProject.accessibility || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Democratização: ", bold: true }), new TextRun({ text: latestProject.democratization || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Cronograma: ", bold: true }), new TextRun({ text: latestProject.chronogram || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Local: ", bold: true }), new TextRun({ text: latestProject.local || "" })] }),
          new Paragraph({ children: [new TextRun({ text: "Equipe: ", bold: true }), new TextRun({ text: latestProject.team || "" })] }),
          new Paragraph({ text: "" }),
 
          // 3. Planilha Orçamentária
          new Paragraph({
            children: [new TextRun({ text: "3. PLANILHA ORÇAMENTÁRIA", bold: true, size: 24 })],
            shading: { fill: "E0E0E0", type: ShadingType.CLEAR, color: "auto" },
            spacing: { before: 200, after: 200 },
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  "DESCRIÇÃO DO ITEM", "JUSTIFICATIVA", "UNIDADE", "QNTD.", "V. UNITÁRIO", "V. TOTAL"
                ].map(text => new TableCell({
                  children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 18 })], alignment: AlignmentType.CENTER })],
                  shading: { fill: "F2F2F2" }
                }))
              }),
              ...(latestProject.budget || []).map(item => new TableRow({
                children: [
                  item.description, item.justification, item.unitOfMeasure, item.quantity.toString(), 
                  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.unitValue),
                  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.total)
                ].map(text => new TableCell({
                  children: [new Paragraph({ children: [new TextRun({ text, size: 18 })] })]
                }))
              }))
            ]
          }),
          new Paragraph({ text: "" }),
          new Paragraph({
            children: [
              new TextRun({ 
                text: `TOTAL DO PROJETO: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((latestProject.budget || []).reduce((sum, i) => sum + i.total, 0))}`, 
                bold: true, 
                size: 24 
              })
            ],
            alignment: AlignmentType.RIGHT
          }),
        ],
      }],
    });
 
    const blob = await Packer.toBlob(docObj);
    saveAs(blob, `${latestProject.title}.docx`);
  };

  if (!project || !edital) return <div className="p-8">Carregando...</div>;

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return profile && (
          <RegistrationDataForm
            profile={profile}
            project={project}
            onComplete={() => {
              fetchProject();
              setCurrentStep(1);
            }}
          />
        );
      case 1:
        return (
          <ProjectAIAssistant
            project={project}
            onComplete={() => {
              fetchProject();
              setCurrentStep(2);
            }}
            onBack={() => setCurrentStep(0)}
          />
        );
      case 2:
        return (
          <BudgetStep
            project={project}
            edital={edital}
            onComplete={() => {
              fetchProject();
              setCurrentStep(3);
            }}
            onBack={() => setCurrentStep(1)}
          />
        );
      case 3:
        return (
          <AnnexesStep
            project={project}
            edital={edital}
            onComplete={() => {
              navigate('/dashboard');
            }}
            onUpdateProject={fetchProject}
            onBack={() => setCurrentStep(2)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-stone-50 font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-6 py-3 flex items-center justify-between z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-stone-100 rounded-xl transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-stone-900 leading-none">{project.title}</h1>
            <p className="text-[10px] text-stone-400 mt-1 uppercase tracking-widest font-bold">{edital.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 mr-4">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${i <= currentStep ? 'bg-primary-600' : 'bg-stone-200'}`} />
            ))}
          </div>
          <button
            onClick={handleExportDoc}
            className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 transition-all shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            Exportar .docx
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 bg-white border-r border-stone-200 p-6 hidden lg:flex flex-col gap-8">
          <div>
            <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Layout className="w-3 h-3" /> Fluxo de Inscrição
            </h3>
            <div className="space-y-2">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(i)}
                    className={`w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between group ${
                      currentStep === i ? 'bg-primary-50 text-primary-700 border border-primary-100' : 'hover:bg-stone-50 text-stone-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                        currentStep === i ? 'bg-primary-600 text-white' : 'bg-stone-100 text-stone-400 group-hover:bg-stone-200'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-semibold">{step.name}</span>
                    </div>
                    {currentStep > i && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            {renderStepContent()}
          </div>

          {/* Bottom Navigation */}
          <div className="bg-white border-t border-stone-200 px-6 py-4 flex items-center justify-between">
            <button
              disabled={currentStep === 0}
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="flex items-center gap-2 text-sm font-bold text-stone-500 hover:text-stone-900 disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="w-5 h-5" /> Anterior
            </button>
            <div className="text-xs font-bold text-stone-400 uppercase tracking-widest">
              Etapa {currentStep + 1} de {STEPS.length}
            </div>
            <button
              disabled={currentStep === STEPS.length - 1}
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="flex items-center gap-2 text-sm font-bold text-primary-600 hover:text-primary-800 disabled:opacity-30 transition-all"
            >
              Próxima <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
