import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ProductionEntry from '../models/ProductionEntry.js';
import Client from '../models/Client.js';
import Supplier from '../models/Supplier.js';
import Application from '../models/Application.js';

/**
 * Dashboard Controller - Handles all dashboard and analytics operations
 * Provides comprehensive statistics, charts data, and key performance indicators
 */

// Get main dashboard overview
const getDashboardOverview = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get basic counts
    const totalUsers = await User.countDocuments({ active: true });
    const totalProducts = await Product.countDocuments();
    const totalClients = await Client.countDocuments({ active: true });
    const totalSuppliers = await Supplier.countDocuments({ active: true });

    // Get recent orders statistics
    const recentOrders = await Order.countDocuments({
      createdAt: { $gte: startDate }
    });

    const pendingOrders = await Order.countDocuments({
      status: 'pending'
    });

    const completedOrders = await Order.countDocuments({
      status: 'delivered',
      createdAt: { $gte: startDate }
    });

    // Get revenue statistics
    const revenueStats = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    // Get production statistics
    const productionStats = await ProductionEntry.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalProduced: { $sum: '$actualQuantity' }
        }
      }
    ]);

    // Get low stock products
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$minStock'] }
    }).limit(10);

    // Get top selling products
    const topProducts = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          productName: '$product.name',
          category: '$product.category',
          totalQuantity: 1,
          totalRevenue: 1
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProducts,
          totalClients,
          totalSuppliers,
          recentOrders,
          pendingOrders,
          completedOrders
        },
        revenue: revenueStats[0] || {
          totalRevenue: 0,
          averageOrderValue: 0,
          orderCount: 0
        },
        production: productionStats,
        lowStockProducts,
        topProducts,
        period: parseInt(period)
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard overview:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get sales analytics
const getSalesAnalytics = async (req, res) => {
  try {
    const { period = '12', type = 'monthly' } = req.query;
    
    let groupBy, dateFormat;
    const startDate = new Date();
    
    if (type === 'daily') {
      startDate.setDate(startDate.getDate() - parseInt(period));
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
        day: { $dayOfMonth: '$createdAt' }
      };
    } else if (type === 'weekly') {
      startDate.setDate(startDate.getDate() - (parseInt(period) * 7));
      groupBy = {
        year: { $year: '$createdAt' },
        week: { $week: '$createdAt' }
      };
    } else { // monthly
      startDate.setMonth(startDate.getMonth() - parseInt(period));
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' }
      };
    }

    // Sales trend over time
    const salesTrend = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } }
    ]);

    // Sales by category
    const salesByCategory = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $group: {
          _id: '$product.category',
          totalRevenue: { $sum: '$items.total' },
          totalQuantity: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // Top clients by revenue
    const topClients = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$client',
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'clients',
          localField: '_id',
          foreignField: '_id',
          as: 'client'
        }
      },
      { $unwind: '$client' },
      {
        $project: {
          clientName: '$client.name',
          clientEmail: '$client.email',
          totalRevenue: 1,
          orderCount: 1
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        salesTrend,
        salesByCategory,
        topClients,
        period: parseInt(period),
        type
      }
    });
  } catch (error) {
    console.error('Error fetching sales analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get production analytics
const getProductionAnalytics = async (req, res) => {
  try {
    const { period = '6', type = 'monthly' } = req.query;
    
    let groupBy;
    const startDate = new Date();
    
    if (type === 'daily') {
      startDate.setDate(startDate.getDate() - parseInt(period));
      groupBy = {
        year: { $year: '$startDate' },
        month: { $month: '$startDate' },
        day: { $dayOfMonth: '$startDate' }
      };
    } else { // monthly
      startDate.setMonth(startDate.getMonth() - parseInt(period));
      groupBy = {
        year: { $year: '$startDate' },
        month: { $month: '$startDate' }
      };
    }

    // Production trend over time
    const productionTrend = await ProductionEntry.aggregate([
      {
        $match: {
          startDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          totalProduced: { $sum: '$actualQuantity' },
          totalPlanned: { $sum: '$plannedQuantity' },
          batchCount: { $sum: 1 },
          averageEfficiency: { $avg: '$efficiency' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Production by product
    const productionByProduct = await ProductionEntry.aggregate([
      {
        $match: {
          startDate: { $gte: startDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$product',
          totalProduced: { $sum: '$actualQuantity' },
          totalPlanned: { $sum: '$plannedQuantity' },
          batchCount: { $sum: 1 },
          averageEfficiency: { $avg: '$efficiency' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          productName: '$product.name',
          category: '$product.category',
          totalProduced: 1,
          totalPlanned: 1,
          batchCount: 1,
          averageEfficiency: 1
        }
      },
      { $sort: { totalProduced: -1 } }
    ]);

    // Quality metrics
    const qualityMetrics = await ProductionEntry.aggregate([
      {
        $match: {
          startDate: { $gte: startDate },
          status: 'completed',
          qualityScore: { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          averageQuality: { $avg: '$qualityScore' },
          totalDefective: { $sum: '$defectiveQuantity' },
          totalProduced: { $sum: '$actualQuantity' },
          batchCount: { $sum: 1 }
        }
      },
      {
        $project: {
          averageQuality: 1,
          totalDefective: 1,
          totalProduced: 1,
          batchCount: 1,
          defectiveRate: {
            $multiply: [
              { $divide: ['$totalDefective', '$totalProduced'] },
              100
            ]
          }
        }
      }
    ]);

    // Efficiency by supervisor
    const efficiencyBySupervisor = await ProductionEntry.aggregate([
      {
        $match: {
          startDate: { $gte: startDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$supervisor',
          averageEfficiency: { $avg: '$efficiency' },
          totalProduced: { $sum: '$actualQuantity' },
          batchCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'supervisor'
        }
      },
      { $unwind: '$supervisor' },
      {
        $project: {
          supervisorName: '$supervisor.name',
          averageEfficiency: 1,
          totalProduced: 1,
          batchCount: 1
        }
      },
      { $sort: { averageEfficiency: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        productionTrend,
        productionByProduct,
        qualityMetrics: qualityMetrics[0] || {
          averageQuality: 0,
          totalDefective: 0,
          totalProduced: 0,
          batchCount: 0,
          defectiveRate: 0
        },
        efficiencyBySupervisor,
        period: parseInt(period),
        type
      }
    });
  } catch (error) {
    console.error('Error fetching production analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get inventory analytics
const getInventoryAnalytics = async (req, res) => {
  try {
    // Stock levels by category
    const stockByCategory = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalStock: { $sum: '$stock' },
          totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
          productCount: { $sum: 1 },
          lowStockCount: {
            $sum: {
              $cond: [{ $lte: ['$stock', '$minStock'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    // Products with low stock
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$minStock'] }
    })
    .select('name category stock minStock price')
    .sort({ stock: 1 })
    .limit(20);

    // Products with high stock
    const highStockProducts = await Product.find({
      $expr: { $gte: ['$stock', { $multiply: ['$minStock', 5] }] }
    })
    .select('name category stock minStock price')
    .sort({ stock: -1 })
    .limit(20);

    // Stock movement (based on recent orders)
    const stockMovement = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
          status: { $ne: 'cancelled' }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          productName: '$product.name',
          category: '$product.category',
          currentStock: '$product.stock',
          totalSold: 1,
          totalRevenue: 1,
          turnoverRate: {
            $divide: ['$totalSold', '$product.stock']
          }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 20 }
    ]);

    // Total inventory value
    const inventoryValue = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        stockByCategory,
        lowStockProducts,
        highStockProducts,
        stockMovement,
        inventoryValue: inventoryValue[0] || {
          totalValue: 0,
          totalProducts: 0,
          totalStock: 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching inventory analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get financial analytics
const getFinancialAnalytics = async (req, res) => {
  try {
    const { period = '12' } = req.query;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(period));

    // Monthly revenue and profit
    const monthlyFinancials = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          totalDiscount: { $sum: '$discountAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Revenue by payment status
    const revenueByStatus = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    // Average order value trend
    const avgOrderTrend = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          averageOrderValue: { $avg: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Top revenue generating products
    const topRevenueProducts = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: startDate }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalRevenue: { $sum: '$items.total' },
          totalQuantity: { $sum: '$items.quantity' },
          averagePrice: { $avg: '$items.price' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          productName: '$product.name',
          category: '$product.category',
          totalRevenue: 1,
          totalQuantity: 1,
          averagePrice: 1
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        monthlyFinancials,
        revenueByStatus,
        avgOrderTrend,
        topRevenueProducts,
        period: parseInt(period)
      }
    });
  } catch (error) {
    console.error('Error fetching financial analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get key performance indicators (KPIs)
const getKPIs = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const currentPeriodStart = new Date();
    currentPeriodStart.setDate(currentPeriodStart.getDate() - parseInt(period));
    
    const previousPeriodStart = new Date();
    previousPeriodStart.setDate(previousPeriodStart.getDate() - (parseInt(period) * 2));
    const previousPeriodEnd = new Date(currentPeriodStart);

    // Current period metrics
    const currentMetrics = await Order.aggregate([
      {
        $facet: {
          current: [
            {
              $match: {
                status: { $ne: 'cancelled' },
                createdAt: { $gte: currentPeriodStart }
              }
            },
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: '$totalAmount' },
                orderCount: { $sum: 1 },
                averageOrderValue: { $avg: '$totalAmount' }
              }
            }
          ],
          previous: [
            {
              $match: {
                status: { $ne: 'cancelled' },
                createdAt: { $gte: previousPeriodStart, $lt: previousPeriodEnd }
              }
            },
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: '$totalAmount' },
                orderCount: { $sum: 1 },
                averageOrderValue: { $avg: '$totalAmount' }
              }
            }
          ]
        }
      }
    ]);

    // Production KPIs
    const productionKPIs = await Production.aggregate([
      {
        $facet: {
          current: [
            {
              $match: {
                startDate: { $gte: currentPeriodStart }
              }
            },
            {
              $group: {
                _id: null,
                totalProduced: { $sum: '$actualQuantity' },
                averageEfficiency: { $avg: '$efficiency' },
                batchCount: { $sum: 1 }
              }
            }
          ],
          previous: [
            {
              $match: {
                startDate: { $gte: previousPeriodStart, $lt: previousPeriodEnd }
              }
            },
            {
              $group: {
                _id: null,
                totalProduced: { $sum: '$actualQuantity' },
                averageEfficiency: { $avg: '$efficiency' },
                batchCount: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]);

    // Calculate growth rates
    const calculateGrowth = (current, previous) => {
      if (!previous || previous === 0) return 0;
      return ((current - previous) / previous) * 100;
    };

    const current = currentMetrics[0].current[0] || {};
    const previous = currentMetrics[0].previous[0] || {};
    const currentProd = productionKPIs[0].current[0] || {};
    const previousProd = productionKPIs[0].previous[0] || {};

    const kpis = {
      revenue: {
        current: current.totalRevenue || 0,
        previous: previous.totalRevenue || 0,
        growth: calculateGrowth(current.totalRevenue || 0, previous.totalRevenue || 0)
      },
      orders: {
        current: current.orderCount || 0,
        previous: previous.orderCount || 0,
        growth: calculateGrowth(current.orderCount || 0, previous.orderCount || 0)
      },
      averageOrderValue: {
        current: current.averageOrderValue || 0,
        previous: previous.averageOrderValue || 0,
        growth: calculateGrowth(current.averageOrderValue || 0, previous.averageOrderValue || 0)
      },
      production: {
        current: currentProd.totalProduced || 0,
        previous: previousProd.totalProduced || 0,
        growth: calculateGrowth(currentProd.totalProduced || 0, previousProd.totalProduced || 0)
      },
      efficiency: {
        current: currentProd.averageEfficiency || 0,
        previous: previousProd.averageEfficiency || 0,
        growth: calculateGrowth(currentProd.averageEfficiency || 0, previousProd.averageEfficiency || 0)
      }
    };

    res.json({
      success: true,
      data: {
        kpis,
        period: parseInt(period)
      }
    });
  } catch (error) {
    console.error('Error fetching KPIs:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get application statistics for dashboard
const getApplicationStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Aplicações hoje
    const applicationsToday = await Application.countDocuments({
      applicationDate: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });
    
    // Receitas pendentes (aplicações com status 'planejada')
    const pendingRecipes = await Application.countDocuments({
      status: 'planejada'
    });
    
    // Área tratada no mês (soma das áreas das aplicações finalizadas)
    const treatedAreaResult = await Application.aggregate([
      {
        $match: {
          status: 'finalizada',
          applicationDate: { $gte: startOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalArea: { $sum: '$area' }
        }
      }
    ]);
    
    const treatedArea = treatedAreaResult.length > 0 ? treatedAreaResult[0].totalArea : 0;
    
    // Alertas ativos (aplicações próximas ao vencimento da carência)
    const alertsDate = new Date();
    alertsDate.setDate(alertsDate.getDate() + 7); // próximos 7 dias
    
    const activeAlerts = await Application.countDocuments({
      status: 'finalizada',
      carencyEndDate: {
        $gte: today,
        $lte: alertsDate
      }
    });
    
    res.json({
      success: true,
      data: {
        applicationsToday,
        pendingRecipes,
        treatedArea: Math.round(treatedArea * 10) / 10, // Arredondar para 1 casa decimal
        activeAlerts
      }
    });
  } catch (error) {
    console.error('Error fetching application stats:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

export {
  getDashboardOverview,
  getSalesAnalytics,
  getProductionAnalytics,
  getInventoryAnalytics,
  getFinancialAnalytics,
  getKPIs,
  getApplicationStats
};