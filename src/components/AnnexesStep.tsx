import React, { useState } from 'react';
import { FileText, Download, CheckCircle2, AlertCircle, Save, Paperclip, ExternalLink, Edit3 } from 'lucide-react';
import { Project, Edital, UserProfile } from '../types';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from 'docx';

interface AnnexesStepProps {
  project: Project;
  edital: Edital;
  onComplete: () => void;
  onBack: () => void;
  onUpdateProject: () => void;
}

const REQUIRED_ANNEXES = [
  { 
    id: 'anexo-vi', 
    name: 'Anexo VI - Declaração de Representação de Coletivo', 
    description: 'Obrigatório para grupos sem CNPJ.',
    requiresType: 'PJ' // Usually for groups, but can be PF representing a group
  },
  { 
    id: 'anexo-vii', 
    name: 'Anexo VII - Declaração Étnico-Racial', 
    description: 'Obrigatório para cotas de pessoas negras ou indígenas.' 
  },
  { 
    id: 'anexo-viii', 
    name: 'Anexo VIII - Declaração de Pessoa com Deficiência', 
    description: 'Obrigatório para cotas de pessoas com deficiência.' 
  },
  { 
    id: 'anexo-ix', 
    name: 'Anexo IX - Declaração de Residência', 
    description: 'Obrigatório para comprovação de residência no município.' 
  },
  { 
    id: 'anexo-x', 
    name: 'Anexo X - Declaração de Não Impedimento', 
    description: 'Obrigatório para todos os proponentes.' 
  },
  { 
    id: 'anexo-xi', 
    name: 'Anexo XI - Declaração de Contrapartida', 
    description: 'Obrigatório para projetos de fomento.' 
  }
];

export const AnnexesStep: React.FC<AnnexesStepProps> = ({ project, edital, onComplete, onBack, onUpdateProject }) => {
  const { profile, user } = useAuth();
  const [annexes, setAnnexes] = useState(project.annexes || REQUIRED_ANNEXES.map(a => ({
    id: a.id,
    name: a.name,
    status: 'pending' as const
  })));
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingAnnex, setEditingAnnex] = useState<string | null>(null);

  // Local state for modal editing
  const [tempData, setTempData] = useState<any>({});

  const handleSaveAnnexData = async () => {
    if (!user || !profile) return;
    setIsSaving(true);
    try {
      // Update Project fields
      if (tempData.accessibility !== undefined || tempData.democratization !== undefined) {
        await updateDoc(doc(db, 'projects', project.id), {
          ...(tempData.accessibility !== undefined && { accessibility: tempData.accessibility }),
          ...(tempData.democratization !== undefined && { democratization: tempData.democratization }),
        });
      }

      // Update Profile fields
      if (tempData.coletivoName !== undefined || tempData.race !== undefined) {
        await updateDoc(doc(db, 'users', user.uid), {
          ...(tempData.coletivoName !== undefined && { 
            coletivo: { ...profile.coletivo, name: tempData.coletivoName } 
          }),
          ...(tempData.race !== undefined && { 
            socioIdentity: { ...profile.socioIdentity, race: tempData.race } 
          }),
        });
      }

      onUpdateProject();
      setEditingAnnex(null);
      setTempData({});
    } catch (err) {
      console.error("Error saving annex data:", err);
      setError("Erro ao salvar dados. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const generateAnnexDoc = async (annexId: string, blank: boolean = false) => {
    if (!profile) return;

    let children: any[] = [];
    const title = REQUIRED_ANNEXES.find(a => a.id === annexId)?.name || '';

    // Common Header
    children.push(
      new Paragraph({
        children: [new TextRun({ text: title, bold: true, size: 28 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    const today = blank ? '[DIA] de [MÊS] de [ANO]' : new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const location = blank ? '[CIDADE]' : (profile.address?.city || 'Cidade de Goiás');

    const fullName = blank ? '[NOME COMPLETO]' : profile.fullName;
    const cpf = blank ? '[CPF]' : profile.cpf;
    const address = blank ? '[ENDEREÇO COMPLETO]' : `${profile.address?.street}, ${profile.address?.number}, ${profile.address?.city}-${profile.address?.state}`;
    const projectTitle = blank ? '[TÍTULO DO PROJETO]' : project.title;
    const editalName = blank ? '[NOME DO EDITAL]' : edital.name;
    const race = blank ? '[RAÇA/ETNIA]' : (profile.socioIdentity?.race || '[RAÇA/ETNIA]');
    const coletivoName = blank ? '[NOME DO COLETIVO]' : (profile.coletivo?.name || '[NOME DO COLETIVO]');
    const accessibility = blank ? '[DESCREVER MEDIDAS DE ACESSIBILIDADE]' : (project.accessibility || '[DESCREVER MEDIDAS DE ACESSIBILIDADE]');
    const democratization = blank ? '[DESCREVER CONTRAPARTIDA]' : (project.democratization || '[DESCREVER CONTRAPARTIDA]');

    switch (annexId) {
      case 'anexo-vi':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, portador(a) do CPF nº ${cpf}, representante do coletivo cultural ${coletivoName}, declaro para os devidos fins que represento os membros abaixo relacionados para fins de inscrição no edital ${editalName}.`, size: 24 })
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: "Membros do Coletivo:", bold: true, size: 24 })],
            spacing: { after: 100 },
          }),
          ...(blank ? [{ name: '[NOME DO MEMBRO]', cpf: '[CPF]' }] : (profile.coletivo?.members || [{ name: '[NOME DO MEMBRO]', cpf: '[CPF]' }])).map(m => 
            new Paragraph({
              children: [new TextRun({ text: `- ${m.name} (CPF: ${m.cpf})`, size: 22 })],
            })
          )
        );
        break;

      case 'anexo-vii':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, portador(a) do CPF nº ${cpf}, residente em ${address}, DECLARO, sob as penas da lei, que sou ${race} e opto por concorrer às vagas reservadas a pessoas negras ou indígenas no edital ${editalName}.`, size: 24 })
            ],
            spacing: { after: 400 },
          })
        );
        break;

      case 'anexo-viii':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, portador(a) do CPF nº ${cpf}, residente em ${address}, DECLARO, sob as penas da lei, que sou Pessoa com Deficiência e opto por concorrer às vagas reservadas no edital ${editalName}.`, size: 24 })
            ],
            spacing: { after: 400 },
          })
        );
        break;

      case 'anexo-ix':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, portador(a) do CPF nº ${cpf}, DECLARO, sob as penas da lei, para fins de inscrição no edital ${editalName}, que sou residente e domiciliado(a) no endereço ${address}, no município de ${location}, há pelo menos 02 (dois) anos.`, size: 24 })
            ],
            spacing: { after: 400 },
          })
        );
        break;

      case 'anexo-x':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, portador(a) do CPF nº ${cpf}, DECLARO não possuir qualquer impedimento legal para contratar com a Administração Pública, nem estar cumprindo sanção de suspensão ou declaração de inidoneidade.`, size: 24 })
            ],
            spacing: { after: 400 },
          })
        );
        break;

      case 'anexo-xi':
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Eu, ${fullName}, proponente do projeto "${projectTitle}", DECLARO que, em caso de aprovação, realizarei a seguinte contrapartida social: ${democratization}, de forma gratuita e acessível à comunidade.`, size: 24 })
            ],
            spacing: { after: 400 },
          })
        );
        break;
    }

    // Signature Area
    children.push(
      new Paragraph({ text: "" }),
      new Paragraph({
        children: [new TextRun({ text: `${location}, ${today}.`, size: 24 })],
        alignment: AlignmentType.RIGHT,
        spacing: { before: 400, after: 800 },
      }),
      new Paragraph({
        children: [new TextRun({ text: "________________________________________________", size: 24 })],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [new TextRun({ text: `${fullName}`, bold: true, size: 24 })],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [new TextRun({ text: `CPF: ${cpf}`, size: 22 })],
        alignment: AlignmentType.CENTER,
      })
    );

    const docObj = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
            },
          },
        },
      },
      sections: [{
        properties: {},
        children: children,
      }],
    });

    const blob = await Packer.toBlob(docObj);
    saveAs(blob, `${title}.docx`);
  };

  const toggleStatus = async (id: string) => {
    const currentAnnex = annexes.find(a => a.id === id);
    if (currentAnnex?.status === 'pending') {
      setUploadingId(id);
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      setUploadingId(null);
    }

    setAnnexes(annexes.map(a => {
      if (a.id === id) {
        return { ...a, status: a.status === 'pending' ? 'uploaded' : 'pending' };
      }
      return a;
    }));
  };

  const handleSave = async () => {
    const allCompleted = annexes.every(a => a.status === 'uploaded');
    if (!allCompleted) {
      setError('Por favor, marque todos os anexos como concluídos antes de finalizar.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const projectRef = doc(db, 'projects', project.id);
      await updateDoc(projectRef, {
        annexes: annexes,
        status: 'completed',
        updatedAt: new Date().toISOString()
      });
      onComplete();
    } catch (err: any) {
      console.error('Error saving annexes:', err);
      setError('Erro ao salvar os anexos.');
    } finally {
      setIsSaving(false);
    }
  };

  const completedCount = annexes.filter(a => a.status === 'uploaded').length;
  const progress = (completedCount / annexes.length) * 100;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      <div className="p-8 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 mb-1">Anexos e Declarações</h2>
          <p className="text-stone-500 text-sm">Baixe os modelos oficiais, assine e marque como concluído.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Progresso</p>
          <div className="flex items-center gap-3">
            <div className="w-32 h-2 bg-stone-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-sm font-bold text-stone-900">{completedCount}/{annexes.length}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="mb-8 p-6 bg-primary-50 border border-primary-100 rounded-3xl flex items-start gap-4 text-primary-900">
          <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-primary-200">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-lg mb-1">Instruções Importantes</p>
            <p className="text-sm opacity-80 leading-relaxed">
              Você deve baixar os modelos abaixo, preencher com seus dados, assinar (preferencialmente via Gov.br) e anexar no portal oficial de inscrição. Marque aqui apenas para controle do seu projeto.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {REQUIRED_ANNEXES.map((annex) => {
            const status = annexes.find(a => a.id === annex.id)?.status || 'pending';
            const isCompleted = status === 'uploaded';

            return (
              <div
                key={annex.id}
                className={`p-6 rounded-3xl border-2 transition-all flex items-center justify-between group ${
                  isCompleted ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-stone-100 hover:border-stone-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isCompleted ? 'bg-emerald-500 text-white' : 'bg-stone-100 text-stone-400 group-hover:bg-stone-200'
                  }`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm mb-1 ${isCompleted ? 'text-emerald-900' : 'text-stone-900'}`}>
                      {annex.name}
                    </h3>
                    <p className="text-xs text-stone-400">{annex.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setEditingAnnex(annex.id)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-stone-500 hover:bg-stone-50 rounded-xl transition-all"
                  >
                    <Edit3 className="w-4 h-4" /> Preencher
                  </button>
                  <button
                    onClick={() => generateAnnexDoc(annex.id, true)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-stone-400 hover:bg-stone-50 rounded-xl transition-all"
                  >
                    <FileText className="w-4 h-4" /> Modelo em Branco
                  </button>
                  <button
                    onClick={() => generateAnnexDoc(annex.id)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                  >
                    <Download className="w-4 h-4" /> Gerar com meus dados
                  </button>
                  <button
                    onClick={() => toggleStatus(annex.id)}
                    disabled={uploadingId === annex.id}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold transition-all min-w-[140px] justify-center ${
                      isCompleted 
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' 
                        : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    }`}
                  >
                    {uploadingId === annex.id ? (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
                        Enviando...
                      </div>
                    ) : isCompleted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Concluído
                      </>
                    ) : (
                      'Marcar como Pronto'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editing Modal */}
      {editingAnnex && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <h3 className="font-bold text-stone-900">Preencher Dados do Anexo</h3>
              <button onClick={() => setEditingAnnex(null)} className="text-stone-400 hover:text-stone-600">
                <AlertCircle className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              {editingAnnex === 'anexo-vi' && (
                <div className="space-y-4">
                  <p className="text-xs text-stone-500 italic">Estes dados são sincronizados com seu perfil.</p>
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Nome do Coletivo</label>
                    <input 
                      type="text" 
                      defaultValue={profile?.coletivo?.name} 
                      onChange={(e) => setTempData({ ...tempData, coletivoName: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm"
                      placeholder="Ex: Coletivo de Arte"
                    />
                  </div>
                  {/* More fields could be added here, but for now we'll keep it simple or guide them to profile */}
                  <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-xl">Para editar os membros do coletivo, acesse a etapa "Dados do Agente Cultural".</p>
                </div>
              )}
              {editingAnnex === 'anexo-vii' && (
                <div className="space-y-4">
                  <p className="text-xs text-stone-500 italic">Estes dados são sincronizados com sua identidade socioidentitária.</p>
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Raça/Etnia</label>
                    <select 
                      defaultValue={profile?.socioIdentity?.race}
                      onChange={(e) => setTempData({ ...tempData, race: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm"
                    >
                      <option value="">Selecione...</option>
                      <option value="Preta">Preta</option>
                      <option value="Parda">Parda</option>
                      <option value="Indígena">Indígena</option>
                    </select>
                  </div>
                </div>
              )}
              {editingAnnex === 'anexo-ix' && (
                <div className="space-y-4">
                  <p className="text-xs text-stone-500 italic">Estes dados são sincronizados com seu endereço residencial.</p>
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Endereço Completo</label>
                    <textarea 
                      defaultValue={`${profile?.address?.street}, ${profile?.address?.number}, ${profile?.address?.neighborhood}, ${profile?.address?.city}-${profile?.address?.state}`}
                      rows={3}
                      readOnly
                      className="w-full px-4 py-2 bg-stone-100 border border-stone-200 rounded-xl text-sm text-stone-500"
                    />
                  </div>
                  <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-xl">Para alterar seu endereço, acesse a etapa "Dados do Agente Cultural".</p>
                </div>
              )}
              {editingAnnex === 'anexo-viii' && (
                <div className="space-y-4">
                  <p className="text-sm text-stone-600">Este anexo utiliza seus dados básicos e confirma sua opção pelas cotas de PcD.</p>
                </div>
              )}
              {editingAnnex === 'anexo-xi' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Contrapartida Social</label>
                    <textarea 
                      defaultValue={project.democratization}
                      onChange={(e) => setTempData({ ...tempData, democratization: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm"
                      placeholder="Descreva a contrapartida que será realizada..."
                    />
                  </div>
                </div>
              )}
              {editingAnnex === 'anexo-x' && (
                <p className="text-sm text-stone-600">Este anexo utiliza apenas seus dados básicos (Nome e CPF) já preenchidos no perfil.</p>
              )}
            </div>
            <div className="p-6 border-t border-stone-100 bg-stone-50/50 flex justify-end gap-3">
              <button onClick={() => { setEditingAnnex(null); setTempData({}); }} className="px-4 py-2 text-sm font-bold text-stone-500">Cancelar</button>
              <button 
                onClick={handleSaveAnnexData}
                disabled={isSaving}
                className="px-6 py-2 bg-primary-600 text-white rounded-xl text-sm font-bold disabled:opacity-50 flex items-center gap-2"
              >
                {isSaving ? 'Salvando...' : 'Confirmar Dados'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-8 border-t border-stone-100 bg-stone-50/50 flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-6 py-3 text-stone-500 font-bold hover:text-stone-900 transition-colors"
        >
          Voltar
        </button>
        <div className="flex items-center gap-4">
          {error && <span className="text-red-500 text-xs font-medium">{error}</span>}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-8 py-3 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-200"
          >
            {isSaving ? 'Salvando...' : (
              <>
                <CheckCircle2 className="w-4 h-4" /> Finalizar Projeto
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
