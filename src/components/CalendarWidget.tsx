import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  MapPin,
  Droplets
} from 'lucide-react';
import { toast } from 'sonner';

// Interface para as aplicações agendadas
interface ScheduledApplication {
  _id: string;
  date: string;
  time: string;
  product: {
    name: string;
    type: 'Defensivo' | 'Fertilizante';
  };
  area: {
    name: string;
    size: number;
  };
  status: 'pendente' | 'concluida' | 'cancelada';
  dosage: number;
  unit: string;
  weather?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
  };
}

interface CalendarWidgetProps {
  className?: string;
}

const CalendarWidget: React.FC<CalendarWidgetProps> = ({ className = '' }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [applications, setApplications] = useState<ScheduledApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Função para buscar aplicações agendadas do backend
  const loadScheduledApplications = async (month: number, year: number) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Você precisa estar logado para visualizar as aplicações');
      }

      // Criar datas de início e fim do mês para a API
      const startDate = new Date(year, month, 1).toISOString().split('T')[0];
      const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0];
      
      const url = `http://localhost:5001/api/applications/scheduled?startDate=${startDate}&endDate=${endDate}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Sessão expirada. Faça login novamente.');
        } else if (response.status === 403) {
          throw new Error('Você não tem permissão para visualizar as aplicações.');
        } else if (response.status >= 500) {
          throw new Error('Erro no servidor. Tente novamente em alguns minutos.');
        } else {
          throw new Error('Erro ao carregar aplicações. Verifique sua conexão.');
        }
      }

      const data = await response.json();
      
      // Log temporário para debug
      console.log(`[CalendarWidget] Carregando aplicações para ${monthNames[month]} ${year}:`, data);
      
      // Converter dados agrupados por data para array de aplicações
      const applicationsArray: ScheduledApplication[] = [];
      if (data.success && data.data) {
        Object.entries(data.data).forEach(([dateKey, apps]: [string, any[]]) => {
          apps.forEach(app => {
            applicationsArray.push({
              _id: app.id,
              date: dateKey,
              time: app.startTime || '06:00',
              product: { 
                name: app.recipe?.name || app.crop || 'Produto não especificado', 
                type: 'Aplicação' 
              },
              area: { 
                name: app.location || 'Área não especificada', 
                size: app.area || 0 
              },
              status: app.status || 'pendente',
              dosage: 0,
              unit: 'L/ha'
            });
          });
        });
      }
      
      console.log(`[CalendarWidget] Total de aplicações processadas: ${applicationsArray.length}`);
      setApplications(applicationsArray);
    } catch (error: any) {
      console.error('Erro ao carregar aplicações:', error);
      setError(error.message || 'Erro desconhecido ao carregar aplicações');
      // Usar dados mock como fallback em caso de erro
      setApplications(getMockApplications());
    } finally {
      setLoading(false);
    }
  };

  // Dados mock para desenvolvimento
  const getMockApplications = (): ScheduledApplication[] => {
    const today = new Date();
    return [
      {
        _id: '1',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString(),
        time: '06:00',
        product: { name: 'Roundup Original', type: 'Defensivo' },
        area: { name: 'Talhão A1', size: 5.2 },
        status: 'pendente',
        dosage: 2.5,
        unit: 'L/ha'
      },
      {
        _id: '2',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3).toISOString(),
        time: '07:30',
        product: { name: 'Fertilizante NPK', type: 'Fertilizante' },
        area: { name: 'Talhão B2', size: 3.8 },
        status: 'pendente',
        dosage: 300,
        unit: 'kg/ha'
      },
      {
        _id: '3',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(),
        time: '06:30',
        product: { name: 'Fungicida Azoxistrobina', type: 'Defensivo' },
        area: { name: 'Talhão C1', size: 4.5 },
        status: 'concluida',
        dosage: 1.8,
        unit: 'L/ha'
      }
    ];
  };

  // Carregar aplicações quando o mês/ano mudar
  useEffect(() => {
    console.log('[CalendarWidget] useEffect executado - carregando aplicações para:', currentDate.getMonth() + 1, currentDate.getFullYear());
    loadScheduledApplications(currentDate.getMonth(), currentDate.getFullYear());
  }, [currentDate]);

  // Função para obter os dias do mês
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Adicionar dias vazios do início
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Adicionar dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  // Função para obter aplicações de uma data específica
  const getApplicationsForDate = (date: Date) => {
    return applications.filter(app => {
      const appDate = new Date(app.date);
      return appDate.toDateString() === date.toDateString();
    });
  };

  // Função para navegar entre meses
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  // Função para obter cor do status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente': return 'bg-yellow-500';
      case 'concluida': return 'bg-green-500';
      case 'cancelada': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const days = getDaysInMonth(currentDate);
  const selectedDateApplications = selectedDate ? getApplicationsForDate(selectedDate) : [];

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5" />
            <span>Aplicações Agendadas</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('prev')}
              disabled={loading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[120px] text-center">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('next')}
              disabled={loading}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="text-red-500 text-center">
              <p className="font-medium">Erro ao carregar aplicações</p>
              <p className="text-sm text-gray-600 mt-1">{error}</p>
            </div>
            <Button 
              onClick={() => loadScheduledApplications(currentDate.getMonth(), currentDate.getFullYear())}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Tentar Novamente
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Calendário */}
            <div className="grid grid-cols-7 gap-1">
              {/* Cabeçalho dos dias da semana */}
              {dayNames.map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 p-2">
                  {day}
                </div>
              ))}
              
              {/* Dias do mês */}
              {days.map((day, index) => {
                if (!day) {
                  return <div key={index} className="p-2"></div>;
                }
                
                const dayApplications = getApplicationsForDate(day);
                const isToday = day.toDateString() === new Date().toDateString();
                const isSelected = selectedDate && day.toDateString() === selectedDate.toDateString();
                
                return (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedDate(day);
                      setShowDetails(dayApplications.length > 0);
                    }}
                    className={`
                      relative p-2 text-sm rounded-lg transition-colors
                      ${isToday ? 'bg-blue-100 text-blue-800 font-semibold' : ''}
                      ${isSelected ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}
                      ${dayApplications.length > 0 ? 'font-medium' : ''}
                    `}
                  >
                    <span>{day.getDate()}</span>
                    {dayApplications.length > 0 && (
                      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
                        {dayApplications.slice(0, 3).map((app, i) => (
                          <div
                            key={`${app._id}-${i}`}
                            className={`w-1.5 h-1.5 rounded-full ${getStatusColor(app.status)}`}
                          ></div>
                        ))}
                        {dayApplications.length > 3 && (
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            
            {/* Detalhes das aplicações do dia selecionado */}
            {showDetails && selectedDate && selectedDateApplications.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">
                  Aplicações para {selectedDate.toLocaleDateString('pt-BR')}
                </h4>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {selectedDateApplications.map(app => (
                    <div key={app._id} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(app.status)}`}></div>
                          <span className="font-medium text-sm">{app.product.name}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            app.product.type === 'Defensivo' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {app.product.type}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 capitalize">{app.status}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{app.time}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>{app.area.name} ({app.area.size}ha)</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Droplets className="h-3 w-3" />
                          <span>{app.dosage} {app.unit}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Legenda */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <span>Pendente</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span>Concluída</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span>Cancelada</span>
                  </div>
                </div>
                <span>Total: {applications.length} aplicações</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CalendarWidget;