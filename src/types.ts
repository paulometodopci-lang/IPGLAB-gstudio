export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  cpf?: string;
  rg?: string;
  birthDate?: string;
  phone?: string;
  whatsapp?: string;
  artisticName?: string;
  cnpj?: string;
  address?: {
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  bankInfo?: {
    bank: string;
    agency: string;
    account: string;
    accountType: string;
  };
  socioIdentity?: {
    gender: string;
    genderDetail?: string;
    race: string;
    raceDetail?: string;
    lgbtqia: string;
    lgbtqiaDetail?: string;
    pcd: boolean;
    pcdType?: string;
    pcdDetail?: string;
    traditionalCommunity: string;
    traditionalCommunityDetail?: string;
    educationLevel?: string;
    monthlyIncome?: string;
    socialProgram?: string;
    socialProgramDetail?: string;
    quota?: boolean;
    quotaDetail?: string;
    mainFunction?: string;
    mainFunctionDetail?: string;
  };
  coletivo?: {
    isRepresenting: boolean;
    name?: string;
    year?: string;
    membersCount?: number;
    members?: { name: string; cpf: string }[];
  };
  bio?: string;
  type?: 'PF' | 'PJ';
  role: 'user' | 'admin';
}

export interface Edital {
  id: string;
  name: string;
  description: string;
  instrumentType: 'premiacao' | 'fomento' | 'apoio';
  state: string;
  deadline: string;
  maxBudget: number;
  active: boolean;
  briefing: string;
  pdfUrl?: string;
  stepsConfig: EditalStep[];
}

export interface EditalStep {
  stepNumber: number;
  name: string;
  description: string;
  systemPrompt: string;
}

export interface BudgetItem {
  id: string;
  description: string;
  justification: string;
  unitOfMeasure: string;
  quantity: number;
  unitValue: number;
  total: number;
  category: string;
  reference?: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface Project {
  id: string;
  userId: string;
  editalId: string;
  title: string;
  status: 'draft' | 'in_progress' | 'completed' | 'submitted' | 'approved';
  conformityScore: number;
  ideaDescription: string;
  modality?: string;
  category?: string;
  subcategory?: string;
  description?: string;
  objectives?: string;
  goals?: string;
  audience?: string;
  justification?: string;
  accessibility?: string;
  democratization?: string;
  chronogram?: string;
  local?: string;
  team?: string;
  budget?: BudgetItem[];
  chatHistory?: Message[];
  annexes?: {
    id: string;
    name: string;
    status: 'pending' | 'uploaded';
    url?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSection {
  id: string;
  projectId: string;
  stepNumber: number;
  stepName: string;
  content: string;
  aiDraft: string;
  isCompleted: boolean;
}
