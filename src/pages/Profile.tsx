import { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { Save, User, MapPin, CreditCard, Heart, BookOpen, DollarSign, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setMessage('');
    try {
      await updateDoc(doc(db, 'users', user.uid), formData);
      setMessage('Perfil atualizado com sucesso!');
    } catch (err) {
      console.error(err);
      setMessage('Erro ao atualizar perfil.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-stone-50 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-stone-100 rounded-xl transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-stone-900">DADOS CADASTRAIS</h1>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-12">
        {message && (
          <div className={`mb-8 p-4 rounded-xl border ${message.includes('Erro') ? 'bg-red-50 border-red-100 text-red-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          
          {/* Dados Básicos */}
          <section className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-600" /> Dados de Identificação
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Tipo de Agente</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'PF' })}
                    className={`flex-1 py-3 rounded-xl border-2 transition-all font-bold ${formData.type === 'PF' ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-stone-100 bg-stone-50 text-stone-400'}`}
                  >
                    Pessoa Física (PF)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'PJ' })}
                    className={`flex-1 py-3 rounded-xl border-2 transition-all font-bold ${formData.type === 'PJ' ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-stone-100 bg-stone-50 text-stone-400'}`}
                  >
                    Pessoa Jurídica (PJ)
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Nome Completo / Razão Social</label>
                <input
                  type="text"
                  value={formData.fullName || ''}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">{formData.type === 'PJ' ? 'CNPJ' : 'CPF'}</label>
                <input
                  type="text"
                  value={formData.cpf || ''}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  placeholder={formData.type === 'PJ' ? "00.000.000/0000-00" : "000.000.000-00"}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">RG</label>
                <input
                  type="text"
                  value={formData.rg || ''}
                  onChange={(e) => setFormData({ ...formData, rg: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Data de Nascimento</label>
                <input
                  type="date"
                  value={formData.birthDate || ''}
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
            </div>
          </section>

          {/* Endereço */}
          <section className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-600" /> Endereço e Contato
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Rua / Logradouro</label>
                <input
                  type="text"
                  value={formData.address?.street || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...(formData.address || { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' }), street: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Número</label>
                <input
                  type="text"
                  value={formData.address?.number || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...(formData.address || { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' }), number: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Bairro</label>
                <input
                  type="text"
                  value={formData.address?.neighborhood || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...(formData.address || { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' }), neighborhood: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Cidade</label>
                <input
                  type="text"
                  value={formData.address?.city || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...(formData.address || { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' }), city: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Estado (UF)</label>
                <input
                  type="text"
                  value={formData.address?.state || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...(formData.address || { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' }), state: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  placeholder="GO"
                  maxLength={2}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Telefone / WhatsApp</label>
                <input
                  type="text"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  placeholder="(62) 00000-0000"
                />
              </div>
            </div>
          </section>

          {/* Identidade Sociocultural */}
          <section className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary-600" /> Identidade Sociocultural
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Raça / Cor</label>
                <select
                  value={formData.socioIdentity?.race || ''}
                  onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity!, race: e.target.value } })}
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
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Gênero</label>
                <select
                  value={formData.socioIdentity?.gender || ''}
                  onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity!, gender: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                >
                  <option value="">Selecione...</option>
                  <option value="Mulher cisgênero">Mulher cisgênero</option>
                  <option value="Homem cisgênero">Homem cisgênero</option>
                  <option value="Mulher Transgênero">Mulher Transgênero</option>
                  <option value="Homem Transgênero">Homem Transgênero</option>
                  <option value="Pessoa Não Binária">Pessoa Não Binária</option>
                </select>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="pcd"
                  checked={formData.socioIdentity?.pcd || false}
                  onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity!, pcd: e.target.checked } })}
                  className="w-5 h-5 rounded border-stone-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="pcd" className="text-sm font-medium text-stone-700">Pessoa com Deficiência (PcD)</label>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="lgbt" className="text-sm font-medium text-stone-700">Pessoa LGBTQIAPN+</label>
                <select
                  id="lgbt"
                  value={formData.socioIdentity?.lgbtqia || ""}
                  onChange={(e) => setFormData({ ...formData, socioIdentity: { ...formData.socioIdentity!, lgbtqia: e.target.value } })}
                  className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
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
                </select>
              </div>
            </div>
          </section>

          {/* Dados Bancários */}
          <section className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-600" /> Dados Bancários
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Banco</label>
                <input
                  type="text"
                  value={formData.bankInfo?.bank || ''}
                  onChange={(e) => setFormData({ ...formData, bankInfo: { ...formData.bankInfo!, bank: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Agência</label>
                <input
                  type="text"
                  value={formData.bankInfo?.agency || ''}
                  onChange={(e) => setFormData({ ...formData, bankInfo: { ...formData.bankInfo!, agency: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Conta</label>
                <input
                  type="text"
                  value={formData.bankInfo?.account || ''}
                  onChange={(e) => setFormData({ ...formData, bankInfo: { ...formData.bankInfo!, account: e.target.value } })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>
            </div>
          </section>

        </form>
      </main>
    </div>
  );
}
