// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'operator' | 'viewer';
  isActive: boolean;
  permissions: UserPermission[];
  profile: {
    phone?: string;
    department?: string;
    position?: string;
    avatar?: string;
  };
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'operator' | 'viewer';
  profile?: {
    phone?: string;
    department?: string;
    position?: string;
  };
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  role?: 'admin' | 'manager' | 'operator' | 'viewer';
  isActive?: boolean;
  profile?: {
    phone?: string;
    department?: string;
    position?: string;
  };
}

// Product types
export interface Product {
  _id: string;
  name: string;
  type: 'framboesa' | 'insumo' | 'embalagem' | 'outros';
  description?: string;
  unit: 'kg' | 'g' | 'unidade' | 'litro' | 'ml';
  currentStock: number;
  minStock: number;
  maxStock?: number;
  price: number;
  cost: number;
  category?: string;
  location?: string;
  expirationDate?: Date;
  supplier?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  // Campos adicionais para compatibilidade com o frontend
  stock?: number; // Alias para currentStock
  sku?: string;
  barcode?: string;
  harvestDate?: string;
  expiryDate?: string;
  organicCertified?: boolean;
  qualityGrade?: 'A' | 'B' | 'C';
  storageConditions?: string;
  notes?: string;
}

export interface CreateProductData {
  name: string;
  type: 'framboesa' | 'insumo' | 'embalagem' | 'outros';
  description?: string;
  unit: 'kg' | 'g' | 'unidade' | 'litro' | 'ml';
  currentStock: number;
  minStock: number;
  maxStock?: number;
  price: number;
  cost: number;
  category?: string;
  location?: string;
  expirationDate?: Date;
  supplier?: string;
  // Campos adicionais para compatibilidade com o frontend
  stock?: number; // Alias para currentStock
  sku?: string;
  barcode?: string;
  harvestDate?: string;
  expiryDate?: string;
  organicCertified?: boolean;
  qualityGrade?: 'A' | 'B' | 'C';
  storageConditions?: string;
  notes?: string;
}

export interface UpdateProductData {
  name?: string;
  type?: 'framboesa' | 'insumo' | 'embalagem' | 'outros';
  description?: string;
  unit?: 'kg' | 'g' | 'unidade' | 'litro' | 'ml';
  currentStock?: number;
  minStock?: number;
  maxStock?: number;
  price?: number;
  cost?: number;
  category?: string;
  location?: string;
  expirationDate?: Date;
  supplier?: string;
  isActive?: boolean;
  // Campos adicionais para compatibilidade com o frontend
  stock?: number; // Alias para currentStock
  sku?: string;
  barcode?: string;
  harvestDate?: string;
  expiryDate?: string;
  organicCertified?: boolean;
  qualityGrade?: 'A' | 'B' | 'C';
  storageConditions?: string;
  notes?: string;
}

// Client types
export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Client {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  document: string;
  address: Address;
  type: 'fisica' | 'juridica';
  isActive: boolean;
  notes?: string;
  lastOrderDate?: Date;
  totalOrders: number;
  totalSpent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateClientData {
  name: string;
  email?: string;
  phone?: string;
  document: string;
  address: Address;
  type: 'fisica' | 'juridica';
  notes?: string;
}

export interface UpdateClientData {
  name?: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: Address;
  type?: 'fisica' | 'juridica';
  isActive?: boolean;
  notes?: string;
}

// Supplier types
export interface Contact {
  name: string;
  phone?: string;
  email?: string;
}

export interface Supplier {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  document: string;
  address: Address;
  contact?: Contact;
  category: string;
  paymentTerms?: string;
  status: 'ativo' | 'inativo' | 'suspenso';
  notes?: string;
  rating: number;
  lastPurchaseDate?: Date;
  totalPurchases: number;
  totalSpent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSupplierData {
  name: string;
  email?: string;
  phone?: string;
  document: string;
  address: Address;
  contact?: Contact;
  category: string;
  paymentTerms?: string;
  notes?: string;
  rating?: number;
}

export interface UpdateSupplierData {
  name?: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: Address;
  contact?: Contact;
  category?: string;
  paymentTerms?: string;
  status?: 'ativo' | 'inativo' | 'suspenso';
  notes?: string;
  rating?: number;
}

// Production Entry types
export interface ProductionEntry {
  _id: string;
  product: string | Product;
  quantity: number;
  unit: string;
  harvestDate: Date;
  quality: 'Excelente' | 'Boa' | 'Regular' | 'Ruim';
  harvestedBy: string | User; // Campo obrigatório para o funcionário responsável
  location?: {
    field?: string;
    section?: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  weatherConditions?: {
    temperature?: number;
    humidity?: number;
    rainfall?: number;
    conditions?: string;
  };
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductionEntryData {
  product: string;
  quantity: number;
  unit: string;
  harvestDate: Date | string;
  quality: 'Excelente' | 'Boa' | 'Regular' | 'Ruim';
  harvestedBy: string; // ID do funcionário responsável
  location?: {
    field?: string;
    section?: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  weatherConditions?: {
    temperature?: number;
    humidity?: number;
    rainfall?: number;
    conditions?: string;
  };
  notes?: string;
}

export interface UpdateProductionEntryData {
  product?: string;
  quantity?: number;
  unit?: string;
  harvestDate?: Date | string;
  quality?: 'Excelente' | 'Boa' | 'Regular' | 'Ruim';
  harvestedBy?: string;
  location?: {
    field?: string;
    section?: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  weatherConditions?: {
    temperature?: number;
    humidity?: number;
    rainfall?: number;
    conditions?: string;
  };
  notes?: string;
}

// Order types
export interface OrderItem {
  product: string | Product;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface StatusHistory {
  status: string;
  date: Date;
  notes?: string;
  changedBy: string | User;
}

export interface Order {
  _id: string;
  orderNumber: string;
  client: string | Client;
  items: OrderItem[];
  status: 'pendente' | 'confirmado' | 'preparando' | 'enviado' | 'entregue' | 'cancelado';
  orderDate: Date;
  deliveryDate?: Date;
  deliveryAddress?: Address;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod?: 'dinheiro' | 'cartao' | 'pix' | 'transferencia' | 'boleto';
  paymentStatus: 'pendente' | 'pago' | 'cancelado';
  notes?: string;
  createdBy: string | User;
  updatedBy?: string | User;
  statusHistory: StatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderData {
  client: string;
  items: Omit<OrderItem, 'total'>[];
  deliveryDate?: Date;
  deliveryAddress?: Address;
  discount?: number;
  shipping?: number;
  paymentMethod?: 'dinheiro' | 'cartao' | 'pix' | 'transferencia' | 'boleto';
  notes?: string;
}

export interface UpdateOrderData {
  client?: string;
  items?: Omit<OrderItem, 'total'>[];
  status?: 'pendente' | 'confirmado' | 'preparando' | 'enviado' | 'entregue' | 'cancelado';
  deliveryDate?: Date;
  deliveryAddress?: Address;
  discount?: number;
  shipping?: number;
  paymentMethod?: 'dinheiro' | 'cartao' | 'pix' | 'transferencia' | 'boleto';
  paymentStatus?: 'pendente' | 'pago' | 'cancelado';
  notes?: string;
}

// Chemical Product types
export interface ChemicalProduct {
  _id: string;
  name: string;
  type: 'herbicida' | 'inseticida' | 'fungicida' | 'acaricida' | 'nematicida' | 'bactericida' | 'adjuvante' | 'fertilizante' | 'outros';
  activeIngredient: string;
  concentration: string;
  unit: 'L' | 'kg' | 'g' | 'ml';
  manufacturer: string;
  registrationNumber?: string;
  currentStock: number;
  minStock: number;
  cost: number;
  expirationDate?: Date;
  isActive: boolean;
  safetyInstructions?: string;
  applicationInstructions?: string;
  carencyPeriod?: number;
  toxicityClass?: 'I' | 'II' | 'III' | 'IV';
  createdAt: Date;
  updatedAt: Date;
}

// Agronomic Recipe types
export interface AgronomicRecipe {
  _id: string;
  name: string;
  description?: string;
  targetPest: string;
  crop: string;
  growthStage: string;
  applicationMethod: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products: {
    product: string | ChemicalProduct;
    dosage: number;
    unit: 'L/ha' | 'kg/ha' | 'g/ha' | 'ml/ha' | 'L/100L' | 'g/100L';
  }[];
  waterVolume: number;
  applicationInterval?: number;
  maxApplications?: number;
  carencyPeriod: number;
  climateConditions?: {
    temperature?: { min: number; max: number };
    humidity?: { min: number; max: number };
    windSpeed?: { max: number };
    rainfall?: string;
  };
  safetyInstructions?: string;
  applicationInstructions?: string;
  technician: string | User;
  status: 'rascunho' | 'pendente_aprovacao' | 'aprovada' | 'rejeitada' | 'inativa';
  version: number;
  parentRecipe?: string;
  approvedBy?: string | User;
  approvedAt?: Date;
  rejectionReason?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAgronomicRecipeData {
  name: string;
  description?: string;
  targetPest: string;
  crop: string;
  growthStage: string;
  applicationMethod: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products: {
    product: string;
    dosage: number;
    unit: 'L/ha' | 'kg/ha' | 'g/ha' | 'ml/ha' | 'L/100L' | 'g/100L';
  }[];
  waterVolume: number;
  applicationInterval?: number;
  maxApplications?: number;
  carencyPeriod: number;
  climateConditions?: {
    temperature?: { min: number; max: number };
    humidity?: { min: number; max: number };
    windSpeed?: { max: number };
    rainfall?: string;
  };
  safetyInstructions?: string;
  applicationInstructions?: string;
  notes?: string;
}

export interface UpdateAgronomicRecipeData {
  name?: string;
  description?: string;
  targetPest?: string;
  crop?: string;
  growthStage?: string;
  applicationMethod?: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products?: {
    product: string;
    dosage: number;
    unit: 'L/ha' | 'kg/ha' | 'g/ha' | 'ml/ha' | 'L/100L' | 'g/100L';
  }[];
  waterVolume?: number;
  applicationInterval?: number;
  maxApplications?: number;
  carencyPeriod?: number;
  climateConditions?: {
    temperature?: { min: number; max: number };
    humidity?: { min: number; max: number };
    windSpeed?: { max: number };
    rainfall?: string;
  };
  safetyInstructions?: string;
  applicationInstructions?: string;
  status?: 'rascunho' | 'pendente_aprovacao' | 'aprovada' | 'rejeitada' | 'inativa';
  notes?: string;
}

// Application types
export interface Application {
  _id: string;
  recipe: string | AgronomicRecipe;
  applicationDate: Date;
  startTime?: string;
  endTime?: string;
  area: number;
  location: string;
  crop: string;
  growthStage: string;
  targetPest: string;
  applicationMethod: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products: {
    product: string | ChemicalProduct;
    dosage: number;
    unit: string;
    totalQuantityUsed: number;
  }[];
  waterVolume: number;
  climateConditions: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection?: string;
    pressure?: number;
    rainfall?: number;
  };
  applicator: string | User;
  supervisor?: string | User;
  technician?: string | User;
  status: 'planejada' | 'em_andamento' | 'concluida' | 'cancelada' | 'adiada';
  effectiveness?: number;
  carencyPeriodEnd?: Date;
  nextApplicationDate?: Date;
  cost: {
    products: number;
    labor: number;
    equipment: number;
    others: number;
  };
  observations?: string;
  photos?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApplicationData {
  recipe: string;
  applicationDate: Date;
  startTime?: string;
  endTime?: string;
  area: number;
  location: string;
  crop: string;
  growthStage: string;
  targetPest: string;
  applicationMethod: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products: {
    product: string;
    dosage: number;
    unit: string;
    totalQuantityUsed: number;
  }[];
  waterVolume: number;
  climateConditions: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection?: string;
    pressure?: number;
    rainfall?: number;
  };
  applicator: string;
  supervisor?: string;
  technician?: string;
  observations?: string;
}

export interface UpdateApplicationData {
  recipe?: string;
  applicationDate?: Date;
  startTime?: string;
  endTime?: string;
  area?: number;
  location?: string;
  crop?: string;
  growthStage?: string;
  targetPest?: string;
  applicationMethod?: 'pulverização' | 'irrigação' | 'solo' | 'sementes' | 'outros';
  products?: {
    product: string;
    dosage: number;
    unit: string;
    totalQuantityUsed: number;
  }[];
  waterVolume?: number;
  climateConditions?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection?: string;
    pressure?: number;
    rainfall?: number;
  };
  applicator?: string;
  supervisor?: string;
  technician?: string;
  status?: 'planejada' | 'em_andamento' | 'concluida' | 'cancelada' | 'adiada';
  effectiveness?: number;
  observations?: string;
  photos?: string[];
}

// Calendar types
export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  status: 'planejada' | 'em_andamento' | 'concluida' | 'cancelada' | 'adiada';
  application: Application;
}

export interface ScheduledApplications {
  [date: string]: Application[];
}

// Permission types
export interface Permission {
  _id: string;
  name: string;
  description?: string;
  module: string;
  action: 'create' | 'read' | 'update' | 'delete';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPermission {
  _id: string;
  user: string | User;
  permission: string | Permission;
  assignedBy: string | User;
  assignedAt: Date;
}

export interface CreatePermissionData {
  name: string;
  description?: string;
  module: string;
  action: 'create' | 'read' | 'update' | 'delete';
}

export interface UpdatePermissionData {
  name?: string;
  description?: string;
  module?: string;
  action?: 'create' | 'read' | 'update' | 'delete';
  isActive?: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  message?: string;
  data: {
    items: T[];
    pagination: PaginationInfo;
  };
  errors?: string[];
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    user: User;
    token: string;
    refreshToken: string;
  };
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Dashboard types
export interface DashboardStats {
  totalProducts: number;
  totalClients: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
  pendingOrders: number;
  monthlyProduction: number;
  monthlyRevenue: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}

// Filter and search types
export interface FilterOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: RegExp;
    message?: string;
  };
}

export interface FormErrors {
  [key: string]: string;
}

// Navigation types
export interface NavItem {
  name: string;
  href: string;
  icon: any;
  permission?: string;
  children?: NavItem[];
}

// Theme types
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}