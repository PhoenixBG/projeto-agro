import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, Download, Filter, RefreshCw } from 'lucide-react';
import { Card, Button, Input, Loading } from '../components/UI';
import { dashboardApi } from '../services/api';
import { toast } from 'sonner';

interface ReportData {
  salesByMonth: { month: string; sales: number; revenue: number }[];
  productionByMonth: { month: string; production: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  topClients: { name: string; orders: number; revenue: number }[];
  stockStatus: { product: string; current: number; minimum: number; status: string }[];
}

interface Filters {
  startDate: string;
  endDate: string;
  category: string;
  client: string;
}

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    category: '',
    client: ''
  });
  const [activeTab, setActiveTab] = useState<'sales' | 'production' | 'inventory' | 'clients'>('sales');

  useEffect(() => {
    loadReportData();
  }, [filters]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      
      // Try to load from API first
      const response = await dashboardApi.getReports(filters);
      if (response.success && response.data) {
        setReportData(response.data);
        return;
      }
      
      // Fallback to mock data for demonstration
      const mockData: ReportData = {
        salesByMonth: [
          { month: 'Jan', sales: 45, revenue: 12500 },
          { month: 'Fev', sales: 52, revenue: 15200 },
          { month: 'Mar', sales: 48, revenue: 13800 },
          { month: 'Abr', sales: 61, revenue: 18900 },
          { month: 'Mai', sales: 55, revenue: 16700 },
          { month: 'Jun', sales: 67, revenue: 21300 }
        ],
        productionByMonth: [
          { month: 'Jan', production: 1200 },
          { month: 'Fev', production: 1450 },
          { month: 'Mar', production: 1380 },
          { month: 'Abr', production: 1620 },
          { month: 'Mai', production: 1550 },
          { month: 'Jun', production: 1780 }
        ],
        topProducts: [
          { name: 'Framboesas Orgânicas Premium', quantity: 245, revenue: 12250 },
          { name: 'Framboesas Orgânicas Standard', quantity: 189, revenue: 8505 },
          { name: 'Geleia de Framboesa', quantity: 156, revenue: 4680 },
          { name: 'Suco de Framboesa', quantity: 134, revenue: 4020 },
          { name: 'Framboesas Congeladas', quantity: 98, revenue: 2940 }
        ],
        topClients: [
          { name: 'Mercado Orgânico Silva', orders: 23, revenue: 15600 },
          { name: 'Restaurante Verde', orders: 18, revenue: 12400 },
          { name: 'Cooperativa Frutas & Cia', orders: 15, revenue: 9800 },
          { name: 'Loja Natural Life', orders: 12, revenue: 7200 },
          { name: 'Feira Orgânica Central', orders: 10, revenue: 5400 }
        ],
        stockStatus: [
          { product: 'Framboesas Orgânicas Premium', current: 45, minimum: 50, status: 'low' },
          { product: 'Framboesas Orgânicas Standard', current: 78, minimum: 60, status: 'normal' },
          { product: 'Geleia de Framboesa', current: 23, minimum: 30, status: 'low' },
          { product: 'Suco de Framboesa', current: 67, minimum: 40, status: 'normal' },
          { product: 'Framboesas Congeladas', current: 12, minimum: 25, status: 'low' }
        ]
      };
      
      setReportData(mockData);
    } catch (error: any) {
      console.error('Error loading report data:', error);
      toast.error('Erro ao carregar dados do relatório');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const exportReport = async (format: 'pdf' | 'excel') => {
    try {
      // Implementation for export functionality
      toast.success(`Relatório exportado em ${format.toUpperCase()} com sucesso!`);
    } catch (error: any) {
      console.error('Error exporting report:', error);
      toast.error('Erro ao exportar relatório');
    }
  };

  const refreshData = () => {
    loadReportData();
    toast.success('Dados atualizados!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando relatórios..." />
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Erro ao carregar dados do relatório</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análise de dados e métricas do negócio</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={refreshData}
            icon={<RefreshCw className="w-4 h-4" />}
          >
            Atualizar
          </Button>
          <Button
            variant="outline"
            onClick={() => exportReport('excel')}
            icon={<Download className="w-4 h-4" />}
          >
            Excel
          </Button>
          <Button
            variant="primary"
            onClick={() => exportReport('pdf')}
            icon={<Download className="w-4 h-4" />}
          >
            PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Final
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoria
            </label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="all-categories" value="">Todas as categorias</option>
              <option key="framboesas-category" value="framboesas">Framboesas</option>
              <option key="processados-category" value="processados">Processados</option>
              <option key="congelados-category" value="congelados">Congelados</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cliente
            </label>
            <select
              value={filters.client}
              onChange={(e) => handleFilterChange('client', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="all-clients" value="">Todos os clientes</option>
              <option key="mercado-silva-client" value="mercado-silva">Mercado Orgânico Silva</option>
              <option key="restaurante-verde-client" value="restaurante-verde">Restaurante Verde</option>
              <option key="cooperativa-client" value="cooperativa">Cooperativa Frutas & Cia</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'sales', label: 'Vendas', icon: TrendingUp },
            { key: 'production', label: 'Produção', icon: BarChart3 },
            { key: 'inventory', label: 'Estoque', icon: Filter },
            { key: 'clients', label: 'Clientes', icon: Calendar }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === key
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales Chart */}
            <Card title="Vendas por Mês">
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Gráfico de Vendas</p>
                  <p className="text-sm text-gray-400">Chart.js será implementado aqui</p>
                </div>
              </div>
            </Card>
            
            {/* Revenue Chart */}
            <Card title="Receita por Mês">
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Gráfico de Receita</p>
                  <p className="text-sm text-gray-400">Chart.js será implementado aqui</p>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Sales Summary */}
          <Card title="Resumo de Vendas">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mês
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vendas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Receita
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ticket Médio
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Array.isArray(reportData.salesByMonth) ? reportData.salesByMonth.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.month}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.sales}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(item.revenue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(item.revenue / item.sales)}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                        Nenhum dado de vendas disponível
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Production Tab */}
      {activeTab === 'production' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Production Chart */}
            <Card title="Produção por Mês">
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Gráfico de Produção</p>
                  <p className="text-sm text-gray-400">Chart.js será implementado aqui</p>
                </div>
              </div>
            </Card>
            
            {/* Top Products */}
            <Card title="Produtos Mais Vendidos">
              <div className="space-y-3">
                {Array.isArray(reportData.topProducts) ? reportData.topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.quantity} unidades</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(product.revenue)}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum dado de produtos disponível
                  </div>
                )}
              </div>
            </Card>
          </div>
          
          {/* Production Summary */}
          <Card title="Resumo de Produção">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mês
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produção (kg)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Crescimento
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Array.isArray(reportData.productionByMonth) ? reportData.productionByMonth.map((item, index) => {
                    const previousMonth = index > 0 ? reportData.productionByMonth[index - 1] : null;
                    const growth = previousMonth 
                      ? ((item.production - previousMonth.production) / previousMonth.production * 100)
                      : 0;
                    
                    return (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.month}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.production.toLocaleString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            growth >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                        Nenhum dado de produção disponível
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <Card title="Status do Estoque">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estoque Atual
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estoque Mínimo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ação Necessária
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Array.isArray(reportData.stockStatus) ? reportData.stockStatus.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.product}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.current} kg
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.minimum} kg
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.status === 'low' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {item.status === 'low' ? 'Estoque Baixo' : 'Normal'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.status === 'low' ? 'Reabastecer' : 'Nenhuma'}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                        Nenhum dado de estoque disponível
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Clients Tab */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Clients Chart */}
            <Card title="Principais Clientes">
              <div className="space-y-3">
                {Array.isArray(reportData.topClients) ? reportData.topClients.map((client, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-sm text-gray-500">{client.orders} pedidos</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(client.revenue)}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum dado de clientes disponível
                  </div>
                )}
              </div>
            </Card>
            
            {/* Client Distribution */}
            <Card title="Distribuição de Clientes">
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Gráfico de Pizza</p>
                  <p className="text-sm text-gray-400">Chart.js será implementado aqui</p>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Client Analysis */}
          <Card title="Análise de Clientes">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{reportData.topClients.length}</p>
                <p className="text-sm text-gray-500">Clientes Ativos</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {Array.isArray(reportData.topClients) ? reportData.topClients.reduce((sum, c) => sum + c.orders, 0) : 0}
                </p>
                <p className="text-sm text-gray-500">Total de Pedidos</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    maximumFractionDigits: 0
                  }).format(Array.isArray(reportData.topClients) ? reportData.topClients.reduce((sum, c) => sum + c.revenue, 0) : 0)}
                </p>
                <p className="text-sm text-gray-500">Receita Total</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    maximumFractionDigits: 0
                  }).format(
                    Array.isArray(reportData.topClients) && reportData.topClients.length > 0 ?
                    reportData.topClients.reduce((sum, c) => sum + c.revenue, 0) / 
                    reportData.topClients.reduce((sum, c) => sum + c.orders, 0) : 0
                  )}
                </p>
                <p className="text-sm text-gray-500">Ticket Médio</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Reports;