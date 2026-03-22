import React, { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign, AlertCircle, Save } from 'lucide-react';
import { Project, BudgetItem, Edital } from '../types';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { BUDGET_LIMITS } from '../constants';

interface BudgetStepProps {
  project: Project;
  edital: Edital;
  onComplete: () => void;
  onBack: () => void;
}

const BUDGET_CATEGORIES = [
  'Recursos Humanos',
  'Produção',
  'Divulgação',
  'Administrativo',
  'Outros'
];

export const BudgetStep: React.FC<BudgetStepProps> = ({ project, edital, onComplete, onBack }) => {
  const [items, setItems] = useState<BudgetItem[]>(project.budget || []);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getBudgetLimit = () => {
    if (project.category && project.subcategory) {
      return BUDGET_LIMITS[project.category]?.[project.subcategory] || edital.maxBudget;
    }
    return edital.maxBudget;
  };

  const currentLimit = getBudgetLimit();
  const totalBudget = items.reduce((sum, item) => sum + item.total, 0);
  const isOverBudget = totalBudget > currentLimit;

  const addItem = () => {
    const newItem: BudgetItem = {
      id: crypto.randomUUID(),
      description: '',
      justification: '',
      unitOfMeasure: '',
      quantity: 1,
      unitValue: 0,
      total: 0,
      category: BUDGET_CATEGORIES[0],
      reference: ''
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof BudgetItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitValue') {
          updatedItem.total = updatedItem.quantity * updatedItem.unitValue;
        }
        return updatedItem;
      }
      return item;
    }));
  };

  const handleSave = async () => {
    // Validation
    const invalidItems = items.filter(item => 
      !item.description.trim() || 
      item.quantity <= 0 || 
      item.unitValue <= 0
    );

    if (invalidItems.length > 0) {
      setError('Por favor, preencha todos os campos corretamente (descrição, quantidade e valor unitário devem ser maiores que zero).');
      return;
    }

    if (items.length === 0) {
      setError('Adicione pelo menos um item ao orçamento.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const projectRef = doc(db, 'projects', project.id);
      await updateDoc(projectRef, {
        budget: items,
        updatedAt: new Date().toISOString()
      });
      onComplete();
    } catch (err: any) {
      console.error('Error saving budget:', err);
      setError('Erro ao salvar a planilha orçamentária.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      <div className="p-8 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 mb-1">Planilha Orçamentária</h2>
          <p className="text-stone-500 text-sm">Organize os custos do seu projeto de acordo com o limite do edital.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Limite do Edital ({project.subcategory || 'Geral'})</p>
          <p className="text-lg font-bold text-stone-900">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(currentLimit)}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        {isOverBudget && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Atenção: Orçamento Excedido</p>
              <p className="text-xs opacity-90">O valor total ultrapassa o limite permitido por este edital.</p>
            </div>
          </div>
        )}

        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="px-2 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-10 text-center">A</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest">B - Descrição do Item</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest">C - Justificativa</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-32">D - Unidade</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-24 text-center">E - Qntd.</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-32">F - V. Unitário</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-32">G - V. Total</th>
                <th className="px-4 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-widest w-32">H - Referência</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {items.map((item, index) => (
                <tr key={item.id} className="hover:bg-stone-50/50 transition-colors">
                  <td className="px-2 py-3 text-center text-[10px] font-bold text-stone-300">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                      placeholder="Ex: Fotógrafo"
                      className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-900 placeholder:text-stone-300"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <textarea
                      value={item.justification}
                      onChange={(e) => updateItem(item.id, 'justification', e.target.value)}
                      placeholder="Necessário para..."
                      rows={1}
                      className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-600 placeholder:text-stone-300 resize-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.unitOfMeasure}
                      onChange={(e) => updateItem(item.id, 'unitOfMeasure', e.target.value)}
                      placeholder="Serviço/Un"
                      className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-600"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-900 text-center"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <span className="text-stone-400 text-xs">R$</span>
                      <input
                        type="number"
                        value={item.unitValue}
                        onChange={(e) => updateItem(item.id, 'unitValue', parseFloat(e.target.value) || 0)}
                        className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-900"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold text-stone-900">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.total)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.reference || ''}
                      onChange={(e) => updateItem(item.id, 'reference', e.target.value)}
                      placeholder="Opcional"
                      className="w-full bg-transparent border-none focus:ring-0 text-sm text-stone-600"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-stone-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-stone-50/50">
                <td colSpan={6} className="px-4 py-4 text-right text-sm font-bold text-stone-500 uppercase tracking-widest">
                  Total Geral (Soma da Coluna G):
                </td>
                <td className="px-4 py-4">
                  <span className={`text-lg font-black ${isOverBudget ? 'text-red-600' : 'text-stone-900'}`}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalBudget)}
                  </span>
                </td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <button
          onClick={addItem}
          className="mt-6 flex items-center gap-2 px-6 py-3 border-2 border-dashed border-stone-200 rounded-2xl text-stone-400 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all w-full justify-center font-bold text-sm"
        >
          <Plus className="w-4 h-4" /> Adicionar Item
        </button>
      </div>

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
            disabled={isSaving || isOverBudget}
            className="flex items-center gap-2 px-8 py-3 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 disabled:opacity-50"
          >
            {isSaving ? 'Salvando...' : (
              <>
                <Save className="w-4 h-4" /> Salvar e Continuar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
