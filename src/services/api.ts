import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  User, CreateUserData, UpdateUserData,
  Product, CreateProductData, UpdateProductData,
  Client, CreateClientData, UpdateClientData,
  Supplier, CreateSupplierData, UpdateSupplierData,
  ProductionEntry, CreateProductionEntryData, UpdateProductionEntryData,
  Order, CreateOrderData, UpdateOrderData,
  Permission, CreatePermissionData, UpdatePermissionData,
  LoginCredentials, AuthResponse, ChangePasswordData,
  ApiResponse, PaginatedResponse, FilterOptions, DashboardStats
} from '../types';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post('http://localhost:5001/api/auth/refresh', {
          refreshToken
        });
          
          if (response.data.success) {
            const { token: newToken, refreshToken: newRefreshToken } = response.data.data;
            localStorage.setItem('authToken', newToken);
            localStorage.setItem('refreshToken', newRefreshToken);
            
            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: CreateUserData): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.post('/auth/register', userData);
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/auth/logout');
    return response.data;
  },

  me: async (): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (userData: Partial<User>): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.put('/auth/profile', userData);
    return response.data;
  },

  changePassword: async (passwordData: ChangePasswordData): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.put('/auth/change-password', passwordData);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  }
};

// Users API
export const usersApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<User[]>> => {
    const response: AxiosResponse<PaginatedResponse<User[]>> = await api.get('/users', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.get(`/users/${id}`);
    return response.data;
  },

  create: async (userData: CreateUserData): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.post('/users', userData);
    return response.data;
  },

  update: async (id: string, userData: UpdateUserData): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/users/${id}`);
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/users/stats');
    return response.data;
  }
};

// Products API
export const productsApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<Product[]>> => {
    const response: AxiosResponse<PaginatedResponse<Product[]>> = await api.get('/products', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Product>> => {
    const response: AxiosResponse<ApiResponse<Product>> = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (productData: CreateProductData): Promise<ApiResponse<Product>> => {
    const response: AxiosResponse<ApiResponse<Product>> = await api.post('/products', productData);
    return response.data;
  },

  update: async (id: string, productData: UpdateProductData): Promise<ApiResponse<Product>> => {
    const response: AxiosResponse<ApiResponse<Product>> = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/products/${id}`);
    return response.data;
  },

  getLowStock: async (): Promise<ApiResponse<Product[]>> => {
    const response: AxiosResponse<ApiResponse<Product[]>> = await api.get('/products/low-stock');
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/products/stats');
    return response.data;
  },

  getWithoutMovements: async (): Promise<ApiResponse<Product[]>> => {
    const response: AxiosResponse<ApiResponse<Product[]>> = await api.get('/products/without-movements');
    return response.data;
  }
};

// Clients API
export const clientsApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<Client[]>> => {
    const response: AxiosResponse<PaginatedResponse<Client[]>> = await api.get('/clients', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Client>> => {
    const response: AxiosResponse<ApiResponse<Client>> = await api.get(`/clients/${id}`);
    return response.data;
  },

  create: async (clientData: CreateClientData): Promise<ApiResponse<Client>> => {
    const response: AxiosResponse<ApiResponse<Client>> = await api.post('/clients', clientData);
    return response.data;
  },

  update: async (id: string, clientData: UpdateClientData): Promise<ApiResponse<Client>> => {
    const response: AxiosResponse<ApiResponse<Client>> = await api.put(`/clients/${id}`, clientData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/clients/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<Client[]>> => {
    const response: AxiosResponse<ApiResponse<Client[]>> = await api.get('/clients/active');
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/clients/stats');
    return response.data;
  }
};

// Suppliers API
export const suppliersApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<Supplier[]>> => {
    const response: AxiosResponse<PaginatedResponse<Supplier[]>> = await api.get('/suppliers', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Supplier>> => {
    const response: AxiosResponse<ApiResponse<Supplier>> = await api.get(`/suppliers/${id}`);
    return response.data;
  },

  create: async (supplierData: CreateSupplierData): Promise<ApiResponse<Supplier>> => {
    const response: AxiosResponse<ApiResponse<Supplier>> = await api.post('/suppliers', supplierData);
    return response.data;
  },

  update: async (id: string, supplierData: UpdateSupplierData): Promise<ApiResponse<Supplier>> => {
    const response: AxiosResponse<ApiResponse<Supplier>> = await api.put(`/suppliers/${id}`, supplierData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/suppliers/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<Supplier[]>> => {
    const response: AxiosResponse<ApiResponse<Supplier[]>> = await api.get('/suppliers/active');
    return response.data;
  },

  updateRating: async (id: string, rating: number): Promise<ApiResponse<Supplier>> => {
    const response: AxiosResponse<ApiResponse<Supplier>> = await api.put(`/suppliers/${id}/rating`, { rating });
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/suppliers/stats');
    return response.data;
  }
};

// Production API
export const productionApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<ProductionEntry[]>> => {
    const response: AxiosResponse<PaginatedResponse<ProductionEntry[]>> = await api.get('/production', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<ProductionEntry>> => {
    const response: AxiosResponse<ApiResponse<ProductionEntry>> = await api.get(`/production/${id}`);
    return response.data;
  },

  create: async (productionData: CreateProductionEntryData): Promise<ApiResponse<ProductionEntry>> => {
    const response: AxiosResponse<ApiResponse<ProductionEntry>> = await api.post('/production', productionData);
    return response.data;
  },

  update: async (id: string, productionData: UpdateProductionEntryData): Promise<ApiResponse<ProductionEntry>> => {
    const response: AxiosResponse<ApiResponse<ProductionEntry>> = await api.put(`/production/${id}`, productionData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/production/${id}`);
    return response.data;
  },

  getByProduct: async (productId: string): Promise<ApiResponse<ProductionEntry[]>> => {
    const response: AxiosResponse<ApiResponse<ProductionEntry[]>> = await api.get(`/production/product/${productId}`);
    return response.data;
  },

  getByDateRange: async (startDate: string, endDate: string): Promise<ApiResponse<ProductionEntry[]>> => {
    const response: AxiosResponse<ApiResponse<ProductionEntry[]>> = await api.get('/production/date-range', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/production/stats');
    return response.data;
  }
};

// Orders API
export const ordersApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<Order[]>> => {
    const response: AxiosResponse<PaginatedResponse<Order[]>> = await api.get('/orders', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Order>> => {
    const response: AxiosResponse<ApiResponse<Order>> = await api.get(`/orders/${id}`);
    return response.data;
  },

  create: async (orderData: CreateOrderData): Promise<ApiResponse<Order>> => {
    const response: AxiosResponse<ApiResponse<Order>> = await api.post('/orders', orderData);
    return response.data;
  },

  update: async (id: string, orderData: UpdateOrderData): Promise<ApiResponse<Order>> => {
    const response: AxiosResponse<ApiResponse<Order>> = await api.put(`/orders/${id}`, orderData);
    return response.data;
  },

  updateStatus: async (id: string, status: string, notes?: string): Promise<ApiResponse<Order>> => {
    const response: AxiosResponse<ApiResponse<Order>> = await api.put(`/orders/${id}/status`, { status, notes });
    return response.data;
  },

  cancel: async (id: string, reason?: string): Promise<ApiResponse<Order>> => {
    const response: AxiosResponse<ApiResponse<Order>> = await api.delete(`/orders/${id}`, {
      data: { reason }
    });
    return response.data;
  },

  getByStatus: async (status: string): Promise<ApiResponse<Order[]>> => {
    const response: AxiosResponse<ApiResponse<Order[]>> = await api.get(`/orders/status/${status}`);
    return response.data;
  },

  getOverdue: async (): Promise<ApiResponse<Order[]>> => {
    const response: AxiosResponse<ApiResponse<Order[]>> = await api.get('/orders/overdue');
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/orders/stats');
    return response.data;
  },

  generatePDF: async (id: string): Promise<Blob> => {
    const response = await api.get(`/orders/${id}/pdf`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

// Permissions API
export const permissionsApi = {
  getAll: async (filters?: FilterOptions): Promise<PaginatedResponse<Permission[]>> => {
    const response: AxiosResponse<PaginatedResponse<Permission[]>> = await api.get('/permissions', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Permission>> => {
    const response: AxiosResponse<ApiResponse<Permission>> = await api.get(`/permissions/${id}`);
    return response.data;
  },

  create: async (permissionData: CreatePermissionData): Promise<ApiResponse<Permission>> => {
    const response: AxiosResponse<ApiResponse<Permission>> = await api.post('/permissions', permissionData);
    return response.data;
  },

  update: async (id: string, permissionData: UpdatePermissionData): Promise<ApiResponse<Permission>> => {
    const response: AxiosResponse<ApiResponse<Permission>> = await api.put(`/permissions/${id}`, permissionData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/permissions/${id}`);
    return response.data;
  },

  getByModule: async (module: string): Promise<ApiResponse<Permission[]>> => {
    const response: AxiosResponse<ApiResponse<Permission[]>> = await api.get(`/permissions/module/${module}`);
    return response.data;
  },

  getUserPermissions: async (userId: string): Promise<ApiResponse<Permission[]>> => {
    const response: AxiosResponse<ApiResponse<Permission[]>> = await api.get(`/permissions/user/${userId}`);
    return response.data;
  },

  assignToUser: async (userId: string, permissionId: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/permissions/assign', {
      userId,
      permissionId
    });
    return response.data;
  },

  removeFromUser: async (userId: string, permissionId: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete('/permissions/remove', {
      data: { userId, permissionId }
    });
    return response.data;
  }
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response: AxiosResponse<ApiResponse<DashboardStats>> = await api.get('/dashboard/stats');
    return response.data;
  },

  getRecentActivity: async (): Promise<ApiResponse<any[]>> => {
    const response: AxiosResponse<ApiResponse<any[]>> = await api.get('/dashboard/recent-activity');
    return response.data;
  },

  getProductionChart: async (period: string): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/dashboard/production-chart', {
      params: { period }
    });
    return response.data;
  },

  getRevenueChart: async (period: string): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/dashboard/revenue-chart', {
      params: { period }
    });
    return response.data;
  },

  getOrdersChart: async (period: string): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/dashboard/orders-chart', {
      params: { period }
    });
    return response.data;
  },

  getReports: async (filters?: any): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.get('/dashboard/reports', {
      params: filters
    });
    return response.data;
  }
}

// Exportar a instância api como exportação nomeada e default
export { api };
export default api;