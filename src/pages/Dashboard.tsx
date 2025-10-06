import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/UI';
import { 
  TrendingUp, 
  Package, 
  Users, 
  ShoppingCart, 
  AlertTriangle,
  Plus,
  Eye,
  DollarSign,
  Activity,
  Calendar,
  Clock,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Truck,
  Factory
} from 'lucide-react';
import { dashboardApi, productsApi, ordersApi } from '../services/api';
import { DashboardStats, Product, Order } from '../types';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import CalendarWidget from '../components/CalendarWidget';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  trendUp?: boolean;
  onClick?: () => void;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, trendUp, onClick }) => {
  return (
    <Card 
      className={`transition-all duration-200 hover:shadow-lg ${
        onClick ? 'cursor-pointer hover:scale-105' : ''
      }`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
            {trend && (
              <div className={`flex items-center text-sm font-medium ${
                trendUp ? 'text-green-600' : 'text-red-600'
              }`}>
                {trendUp ? (
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 mr-1" />
                )}
                <span>{trend} vs mês anterior</span>
              </div>
            )}
          </div>
          <div className={`p-4 rounded-full ${
            trendUp === false ? 'bg-red-100' : 'bg-blue-100'
          }`}>
            <Icon className={`h-8 w-8 ${
              trendUp === false ? 'text-red-600' : 'text-blue-600'
            }`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        
        // Load dashboard statistics from backend
        const statsResponse = await dashboardApi.getStats();
        if (statsResponse.success) {
          setStats(statsResponse.data);
        }

        // Load recent activity
        const activityResponse = await dashboardApi.getRecentActivity();
        if (activityResponse.success) {
          setRecentActivity(activityResponse.data || []);
        }

        // Load chart data from backend
        const [productionChart, revenueChart] = await Promise.all([
          dashboardApi.getProductionChart('30'),
          dashboardApi.getRevenueChart('30')
        ]);

        if (productionChart.success && revenueChart.success) {
          setChartData({
            production: productionChart.data,
            revenue: revenueChart.data
          });
        }

        // Load low stock products
        const productsResponse = await productsApi.getAll({ 
          filters: { lowStock: true },
          limit: 10 
        });
        if (productsResponse.success) {
          setLowStockProducts(productsResponse.data.items || []);
        }

        // Load recent orders
        const ordersResponse = await ordersApi.getAll({ 
          limit: 5,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        });
        if (ordersResponse.success) {
          setRecentOrders(ordersResponse.data.items || []);
        }
        
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
        toast.error('Erro ao carregar dados do dashboard');
        
        // Fallback to default stats if API fails
        setStats({
          totalProducts: 0,
          totalClients: 0,
          totalOrders: 0,
          totalRevenue: 0,
          lowStockProducts: 0,
          pendingOrders: 0,
          monthlyProduction: 0,
          totalSuppliers: 0
        });
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Visão geral do sistema de gestão agrícola
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Hoje: {formatDate(new Date())}</span>
          </Button>
          <Button 
            onClick={() => navigate('/products/new')} 
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Produto</span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total de Produtos"
          value={stats?.totalProducts || 0}
          icon={Package}
          trend="+12%"
          trendUp={true}
          onClick={() => navigate('/products')}
        />
        <StatsCard
          title="Clientes Ativos"
          value={stats?.totalClients || 0}
          icon={Users}
          trend="+8%"
          trendUp={true}
          onClick={() => navigate('/clients')}
        />
        <StatsCard
          title="Pedidos do Mês"
          value={stats?.totalOrders || 0}
          icon={ShoppingCart}
          trend="+15%"
          trendUp={true}
          onClick={() => navigate('/orders')}
        />
        <StatsCard
          title="Receita Mensal"
          value={formatCurrency(stats?.totalRevenue || 0)}
          icon={DollarSign}
          trend="+22%"
          trendUp={true}
          onClick={() => navigate('/reports')}
        />
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Estoque Baixo"
          value={stats?.lowStockProducts || 0}
          icon={AlertTriangle}
          trend="-5%"
          trendUp={false}
          onClick={() => navigate('/inventory')}
        />
        <StatsCard
          title="Pedidos Pendentes"
          value={stats?.pendingOrders || 0}
          icon={Clock}
          trend="+3%"
          trendUp={true}
          onClick={() => navigate('/orders?status=pending')}
        />
        <StatsCard
          title="Produção Mensal"
          value={`${stats?.monthlyProduction || 0} kg`}
          icon={Factory}
          trend="+18%"
          trendUp={true}
          onClick={() => navigate('/production')}
        />
        <StatsCard
          title="Fornecedores Ativos"
          value={stats?.totalSuppliers || 0}
          icon={Truck}
          trend="+2%"
          trendUp={true}
          onClick={() => navigate('/suppliers')}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Produção Mensal</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Gráfico de produção será implementado</p>
                <p className="text-sm text-gray-400">Dados dos últimos 30 dias</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="h-5 w-5" />
              <span>Receita por Categoria</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Gráfico de receita será implementado</p>
                <p className="text-sm text-gray-400">Distribuição por produtos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Widget */}
      <CalendarWidget className="" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Atividades Recentes</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        activity.type === 'order' ? 'bg-blue-500' :
                        activity.type === 'production' ? 'bg-green-500' :
                        activity.type === 'inventory' ? 'bg-yellow-500' : 'bg-gray-500'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-500">{formatDate(activity.timestamp || activity.createdAt)}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">{activity.type}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Nenhuma atividade recente</p>
                <p className="text-sm text-gray-400">As atividades aparecerão aqui conforme você usar o sistema</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5" />
              <span>Ações Rápidas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-green-50 hover:border-green-300 transition-colors"
                onClick={() => navigate('/products/new')}
              >
                <Package className="h-6 w-6 text-green-600" />
                <span className="text-sm font-medium">Novo Produto</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={() => navigate('/orders/new')}
              >
                <ShoppingCart className="h-6 w-6 text-blue-600" />
                <span className="text-sm font-medium">Novo Pedido</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-purple-50 hover:border-purple-300 transition-colors"
                onClick={() => navigate('/production/new')}
              >
                <Factory className="h-6 w-6 text-purple-600" />
                <span className="text-sm font-medium">Registrar Produção</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                onClick={() => navigate('/clients/new')}
              >
                <Users className="h-6 w-6 text-orange-600" />
                <span className="text-sm font-medium">Novo Cliente</span>
              </Button>
            </div>
            
            {/* Additional Quick Actions */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <Button 
                variant="ghost" 
                size="sm"
                className="flex items-center space-x-2 justify-start"
                onClick={() => navigate('/suppliers/new')}
              >
                <Truck className="h-4 w-4" />
                <span>Novo Fornecedor</span>
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="flex items-center space-x-2 justify-start"
                onClick={() => navigate('/inventory')}
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Ver Estoque</span>
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="flex items-center space-x-2 justify-start"
                onClick={() => navigate('/reports')}
              >
                <BarChart3 className="h-4 w-4" />
                <span>Relatórios</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {stats && stats.lowStockProducts > 0 && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              <span>Alertas de Estoque Baixo</span>
              <Badge variant="destructive" className="ml-2">
                {stats.lowStockProducts}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-red-800 mb-1">
                    Produtos com estoque baixo detectados
                  </h4>
                  <p className="text-sm text-red-700 mb-3">
                    {stats.lowStockProducts} produto(s) estão com estoque abaixo do nível mínimo.
                    Considere reabastecer para evitar rupturas.
                  </p>
                  <div className="flex space-x-3">
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="border-red-300 text-red-700 hover:bg-red-100"
                      onClick={() => navigate('/inventory?filter=low-stock')}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Ver Produtos
                    </Button>
                    <Button 
                      size="sm"
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => navigate('/products/restock')}
                    >
                      <Package className="h-4 w-4 mr-1" />
                      Reabastecer
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Resumo de Performance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {stats?.monthlyProduction || 0} kg
              </div>
              <p className="text-sm text-gray-600">Produção este mês</p>
              <div className="flex items-center justify-center mt-1 text-sm text-green-600">
                <ArrowUpRight className="h-4 w-4 mr-1" />
                <span>+18% vs mês anterior</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {formatCurrency(stats?.totalRevenue || 0)}
              </div>
              <p className="text-sm text-gray-600">Receita este mês</p>
              <div className="flex items-center justify-center mt-1 text-sm text-blue-600">
                <ArrowUpRight className="h-4 w-4 mr-1" />
                <span>+22% vs mês anterior</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {stats?.pendingOrders || 0}
              </div>
              <p className="text-sm text-gray-600">Pedidos pendentes</p>
              <div className="flex items-center justify-center mt-1 text-sm text-purple-600">
                <Clock className="h-4 w-4 mr-1" />
                <span>Requer atenção</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;