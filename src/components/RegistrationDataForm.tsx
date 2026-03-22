import { useState } from 'react';
import { UserProfile, Project } from '../types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Save, User, Briefcase, MapPin, Users, Heart, GraduationCap, DollarSign, ShieldCheck, AlertCircle } from 'lucide-react';

interface Props {
  profile: UserProfile;
  project: Project;
  onComplete: () => void;
}

export default function RegistrationDataForm({ profile, project, onComplete }: Props) {
  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    artisticName: profile.artisticName || '',
    cpf: profile.cpf || '',
    cnpj: profile.cnpj || '',
    rg: profile.rg || '',
    birthDate: profile.birthDate || '',
    email: profile.email || '',
    phone: profile.phone || '',
    whatsapp: profile.whatsapp || '',
    type: profile.type || 'PF',
    address: {
      street: profile.address?.street || '',
      number: profile.address?.number || '',
      complement: profile.address?.complement || '',
      neighborhood: profile.address?.neighborhood || '',
      city: profile.address?.city || '',
      state: profile.address?.state || '',
      zipCode: profile.address?.zipCode || '',
    },
    socioIdentity: {
      gender: profile.socioIdentity?.gender || '',
      genderDetail: profile.socioIdentity?.genderDetail || '',
      race: profile.socioIdentity?.race || '',
      raceDetail: profile.socioIdentity?.raceDetail || '',
      lgbtqia: profile.socioIdentity?.lgbtqia || '',
      lgbtqiaDetail: profile.socioIdentity?.lgbtqiaDetail || '',
      pcd: profile.socioIdentity?.pcd || false,
      pcdType: profile.socioIdentity?.pcdType || '',
      pcdDetail: profile.socioIdentity?.pcdDetail || '',
      traditionalCommunity: profile.socioIdentity?.traditionalCommunity || '',
      traditionalCommunityDetail: profile.socioIdentity?.traditionalCommunityDetail || '',
      educationLevel: profile.socioIdentity?.educationLevel || '',
      monthlyIncome: profile.socioIdentity?.monthlyIncome || '',
      socialProgram: profile.socioIdentity?.socialProgram || '',
      socialProgramDetail: profile.socioIdentity?.socialProgramDetail || '',
      quota: profile.socioIdentity?.quota || false,
      quotaDetail: profile.socioIdentity?.quotaDetail || '',
      mainFunction: profile.socioIdentity?.mainFunction || '',
      mainFunctionDetail: profile.socioIdentity?.mainFunctionDetail || '',
    },
    coletivo: {
      isRepresenting: profile.coletivo?.isRepresenting || false,
      name: profile.coletivo?.name || '',
      year: profile.coletivo?.year || '',
      membersCount: profile.coletivo?.membersCount || 0,
    },
    bio: profile.bio || '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  const validate = () => {
    const missing: string[] = [];
    if (!formData.fullName) missing.push(formData.type === 'PF' ? 'Nome Completo' : 'Razão Social');
    if (formData.type === 'PF' && !formData.cpf) missing.push('CPF');
    if (formData.type === 'PJ' && !formData.cnpj) missing.push('CNPJ');
    if (!formData.phone) missing.push('Telefone');
    if (!formData.address.street) missing.push('Logradouro');
    if (!formData.address.number) missing.push('Número');
    if (!formData.address.city) missing.push('Cidade');
    if (!formData.address.zipCode) missing.push('CEP');
    
    setMissingFields(missing);
    return missing.length === 0;
  };

  const handleSave = async (force = false) => {
    if (!force && !validate()) {
      setShowValidationModal(true);
      return;
    }

    setIsSaving(true);
    try {
      // Update User Profile
      await updateDoc(doc(db, 'users', profile.uid), {
        fullName: formData.fullName,
        artisticName: formData.artisticName,
        cpf: formData.cpf,
        cnpj: formData.cnpj,
        rg: formData.rg,
        birthDate: formData.birthDate,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        type: formData.type,
        address: formData.address,
        socioIdentity: formData.socioIdentity,
        coletivo: formData.coletivo,
        bio: formData.bio,
        updatedAt: new Date().toISOString(),
      });

      onComplete();
    } catch (error) {
      console.error('Error saving registration data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 overflow-y-auto h-full pb-32">
      {/* 1. DADOS DO(A) AGENTE CULTURAL */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <User className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">1. Dados do(a) Agente Cultural</h2>
            <p className="text-sm text-stone-500">Informações pessoais e de contato</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Tipo de Agente</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'PF' | 'PJ' })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="PF">Pessoa Física (PF) / MEI</option>
              <option value="PJ">Pessoa Jurídica (PJ)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              {formData.type === 'PF' ? 'Nome Completo' : 'Razão Social'}
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Nome Artístico / Social</label>
            <input
              type="text"
              value={formData.artisticName}
              onChange={(e) => setFormData({ ...formData, artisticName: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">CPF</label>
            <input
              type="text"
              value={formData.cpf}
              onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">CNPJ (MEI ou Empresa)</label>
            <input
              type="text"
              value={formData.cnpj}
              onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">RG / Inscrição Estadual</label>
            <input
              type="text"
              value={formData.rg}
              onChange={(e) => setFormData({ ...formData, rg: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Data de Nascimento / Fundação</label>
            <input
              type="date"
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">E-mail</label>
            <input
              type="email"
              value={formData.email}
              readOnly
              className="w-full px-4 py-3 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Telefone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Whatsapp / Telegram</label>
            <input
              type="text"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Mini Currículo</label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            placeholder="Resumo do seu currículo destacando as principais atuações culturais realizadas..."
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none"
          />
        </div>
      </div>

      {/* ENDEREÇO */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">Endereço</h2>
            <p className="text-sm text-stone-500">Local de residência ou sede</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Logradouro</label>
            <input
              type="text"
              value={formData.address.street}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, street: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Número</label>
            <input
              type="text"
              value={formData.address.number}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, number: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Bairro</label>
            <input
              type="text"
              value={formData.address.neighborhood}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, neighborhood: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Cidade</label>
            <input
              type="text"
              value={formData.address.city}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">CEP</label>
            <input
              type="text"
              value={formData.address.zipCode}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, zipCode: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* IDENTIDADE SOCIO-CULTURAL */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">Identidade Sócio-Cultural</h2>
            <p className="text-sm text-stone-500">Informações para políticas de ação afirmativa</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Comunidade Tradicional</label>
            <select
              value={formData.socioIdentity.traditionalCommunity}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, traditionalCommunity: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Não pertenço">Não pertenço</option>
              <option value="Extrativistas">Comunidades Extrativistas</option>
              <option value="Ribeirinhas">Comunidades Ribeirinhas</option>
              <option value="Rurais">Comunidades Rurais</option>
              <option value="Periférica">Área periférica</option>
              <option value="Indígenas">Indígenas</option>
              <option value="Ciganos">Povos Ciganos</option>
              <option value="Pescadores">Pescadores(as) Artesanais</option>
              <option value="Terreiro">Povos de Terreiro</option>
              <option value="Quilombolas">Quilombolas</option>
              <option value="Outra">Outra</option>
            </select>
            {formData.socioIdentity.traditionalCommunity === 'Outra' && (
              <input
                type="text"
                placeholder="Indique qual..."
                value={formData.socioIdentity.traditionalCommunityDetail}
                onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, traditionalCommunityDetail: e.target.value } })}
                className="w-full mt-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Gênero</label>
            <select
              value={formData.socioIdentity.gender}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, gender: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Mulher cis">Mulher cisgênero</option>
              <option value="Homem cis">Homem cisgênero</option>
              <option value="Mulher trans">Mulher Transgênero</option>
              <option value="Homem trans">Homem Transgênero</option>
              <option value="Não binária">Pessoa Não Binária</option>
              <option value="Não informar">Não informar</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">LGBTQIA+</label>
            <select
              value={formData.socioIdentity.lgbtqia}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, lgbtqia: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Não se aplica">Não se aplica</option>
              <option value="Lésbica">Lésbica</option>
              <option value="Gay">Gay</option>
              <option value="Bissexual">Bissexual</option>
              <option value="Transexual">Transexual</option>
              <option value="Queer">Queer</option>
              <option value="Intersexo">Intersexo</option>
              <option value="Assexual">Assexual</option>
              <option value="Pansexual">Pansexual</option>
              <option value="Outras">Outras identidades</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Raça, cor ou etnia</label>
            <select
              value={formData.socioIdentity.race}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, race: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Branca">Branca</option>
              <option value="Preta">Preta</option>
              <option value="Parda">Parda</option>
              <option value="Indígena">Indígena</option>
              <option value="Amarela">Amarela</option>
            </select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="pcd"
                checked={formData.socioIdentity.pcd}
                onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, pcd: e.target.checked } })}
                className="w-5 h-5 rounded border-stone-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="pcd" className="text-sm font-bold text-stone-700">Pessoa com Deficiência (PcD)</label>
            </div>
            {formData.socioIdentity.pcd && (
              <select
                value={formData.socioIdentity.pcdType}
                onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, pcdType: e.target.value } })}
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
              >
                <option value="">Tipo de deficiência...</option>
                <option value="Auditiva">Auditiva</option>
                <option value="Física">Física</option>
                <option value="Intelectual">Intelectual</option>
                <option value="Múltipla">Múltipla</option>
                <option value="Visual">Visual</option>
                <option value="Outro">Outro</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* ESCOLARIDADE E RENDA */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">Escolaridade e Renda</h2>
            <p className="text-sm text-stone-500">Perfil socioeconômico</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Grau de Escolaridade</label>
            <select
              value={formData.socioIdentity.educationLevel}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, educationLevel: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Sem formal">Não tenho Educação Formal</option>
              <option value="Fund Incompleto">Ensino Fundamental Incompleto</option>
              <option value="Fund Completo">Ensino Fundamental Completo</option>
              <option value="Médio Incompleto">Ensino Médio Incompleto</option>
              <option value="Médio Completo">Ensino Médio Completo</option>
              <option value="Técnico">Curso Técnico Completo</option>
              <option value="Superior Incompleto">Ensino Superior Incompleto</option>
              <option value="Superior Completo">Ensino Superior Completo</option>
              <option value="Pós Incompleta">Pós Graduação Incompleta</option>
              <option value="Pós Completa">Pós-Graduação Completa</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Renda Mensal Individual</label>
            <select
              value={formData.socioIdentity.monthlyIncome}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, monthlyIncome: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Nenhuma">Nenhuma renda</option>
              <option value="Até 1">Até 1 salário mínimo</option>
              <option value="1 a 3">De 1 a 3 salários mínimos</option>
              <option value="3 a 5">De 3 a 5 salários mínimos</option>
              <option value="5 a 8">De 5 a 8 salários mínimos</option>
              <option value="8 a 10">De 8 a 10 salários mínimos</option>
              <option value="Acima 10">Acima de 10 salários mínimos</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Beneficiário de Programa Social?</label>
            <select
              value={formData.socioIdentity.socialProgram}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, socialProgram: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="Não">Não</option>
              <option value="Bolsa Família">Bolsa Família</option>
              <option value="BPC">Benefício de Prestação Continuada (BPC)</option>
              <option value="Outro">Outro</option>
            </select>
          </div>
        </div>
      </div>

      {/* COTAS E FUNÇÃO */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">Cotas e Função Profissional</h2>
            <p className="text-sm text-stone-500">Informações de concorrência e atuação</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="quota"
                checked={formData.socioIdentity.quota}
                onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, quota: e.target.checked } })}
                className="w-5 h-5 rounded border-stone-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="quota" className="text-sm font-bold text-stone-700">Vai concorrer às cotas?</label>
            </div>
            {formData.socioIdentity.quota && (
              <select
                value={formData.socioIdentity.quotaDetail}
                onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, quotaDetail: e.target.value } })}
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
              >
                <option value="">Se sim, qual?</option>
                <option value="Pessoa negra">Pessoa negra</option>
                <option value="Pessoa indígena">Pessoa indígena</option>
                <option value="Pessoa com deficiência">Pessoa com deficiência</option>
              </select>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Principal função no campo artístico</label>
            <select
              value={formData.socioIdentity.mainFunction}
              onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity, mainFunction: e.target.value } })}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              <option value="">Selecione...</option>
              <option value="Artista">Artista, Artesão(a), Brincante...</option>
              <option value="Instrutor">Instrutor(a), oficineiro(a)...</option>
              <option value="Curador">Curador(a), Programador(a)...</option>
              <option value="Produtor">Produtor(a)</option>
              <option value="Gestor">Gestor(a)</option>
              <option value="Técnico">Técnico(a)</option>
              <option value="Consultor">Consultor(a), Pesquisador(a)...</option>
              <option value="Outro">Outro(a)s</option>
            </select>
          </div>
        </div>
      </div>

      {/* COLETIVO */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900">Representação de Coletivo</h2>
            <p className="text-sm text-stone-500">Grupos sem personalidade jurídica (sem CNPJ)</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isRepresenting"
              checked={formData.coletivo.isRepresenting}
              onChange={(e) => setFormData({ ...formData, coletivo: { ...formData.coletivo, isRepresenting: e.target.checked } })}
              className="w-5 h-5 rounded border-stone-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="isRepresenting" className="text-sm font-bold text-stone-700">Está representando um coletivo?</label>
          </div>

          {formData.coletivo.isRepresenting && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-stone-100">
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Nome do Coletivo</label>
                <input
                  type="text"
                  value={formData.coletivo.name}
                  onChange={(e) => setFormData({ ...formData, coletivo: { ...formData.coletivo, name: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Ano de Criação</label>
                <input
                  type="text"
                  value={formData.coletivo.year}
                  onChange={(e) => setFormData({ ...formData, coletivo: { ...formData.coletivo, year: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Quantas pessoas fazem parte?</label>
                <input
                  type="number"
                  value={formData.coletivo.membersCount}
                  onChange={(e) => setFormData({ ...formData, coletivo: { ...formData.coletivo, membersCount: parseInt(e.target.value) || 0 } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end sticky bottom-8 z-10">
        <button
          onClick={() => handleSave(false)}
          disabled={isSaving}
          className="flex items-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {isSaving ? 'Salvando...' : 'Salvar e Continuar'}
        </button>
      </div>

      {/* Validation Modal */}
      {showValidationModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl border border-stone-100">
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">Campos Incompletos</h3>
            <p className="text-stone-500 text-sm mb-6 leading-relaxed">
              Os seguintes campos são essenciais para a inscrição oficial, mas estão vazios:
              <ul className="mt-3 space-y-1 list-disc list-inside text-stone-600 font-medium">
                {missingFields.map(f => <li key={f}>{f}</li>)}
              </ul>
              <p className="mt-4">Deseja continuar mesmo assim ou prefere preencher agora?</p>
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowValidationModal(false)}
                className="w-full py-4 bg-stone-100 text-stone-900 rounded-2xl font-bold hover:bg-stone-200 transition-all"
              >
                Preencher agora
              </button>
              <button
                onClick={() => {
                  setShowValidationModal(false);
                  handleSave(true);
                }}
                className="w-full py-4 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 transition-all"
              >
                Continuar mesmo assim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
