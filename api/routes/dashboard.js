import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Client from '../models/Client.js';
import Order from '../models/Order.js';
import ProductionEntry from '../models/ProductionEntry.js';
import { getApplicationStats } from '../controllers/dashboardController.js';

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // Get current date and first day of current month
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get production stats
    const currentMonthProduction = await ProductionEntry.aggregate([
      {
        $match: {
          harvestDate: { $gte: firstDayOfMonth, $lte: now }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$quantity' }
        }
      }
    ]);

    const lastMonthProduction = await ProductionEntry.aggregate([
      {
        $match: {
          harvestDate: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$quantity' }
        }
      }
    ]);

    const totalProduction = currentMonthProduction[0]?.total || 0;
    const lastMonthProductionTotal = lastMonthProduction[0]?.total || 0;
    const productionChange = lastMonthProductionTotal > 0 
      ? ((totalProduction - lastMonthProductionTotal) / lastMonthProductionTotal * 100).toFixed(1)
      : 0;

    // Get orders stats
    const activeOrders = await Order.countDocuments({ 
      status: { $in: ['pending', 'processing', 'confirmed'] }
    });

    const currentMonthOrders = await Order.countDocuments({
      createdAt: { $gte: firstDayOfMonth, $lte: now }
    });

    const lastMonthOrders = await Order.countDocuments({
      createdAt: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth }
    });

    const ordersChange = lastMonthOrders > 0 
      ? ((currentMonthOrders - lastMonthOrders) / lastMonthOrders * 100).toFixed(1)
      : 0;

    // Get revenue stats
    const currentMonthRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: firstDayOfMonth, $lte: now },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    const lastMonthRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    const monthlyRevenue = currentMonthRevenue[0]?.total || 0;
    const lastMonthRevenueTotal = lastMonthRevenue[0]?.total || 0;
    const revenueChange = lastMonthRevenueTotal > 0 
      ? ((monthlyRevenue - lastMonthRevenueTotal) / lastMonthRevenueTotal * 100).toFixed(1)
      : 0;

    // Get clients stats
    const activeClients = await Client.countDocuments({ status: 'active' });
    const currentMonthClients = await Client.countDocuments({
      createdAt: { $gte: firstDayOfMonth, $lte: now }
    });
    const lastMonthClients = await Client.countDocuments({
      createdAt: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth }
    });

    const clientsChange = lastMonthClients > 0 
      ? ((currentMonthClients - lastMonthClients) / lastMonthClients * 100).toFixed(1)
      : 0;

    // Get low stock products
    const lowStockProducts = await Product.find({
      stock: { $lt: 10 }, // Products with less than 10 units
      isActive: true
    }).select('name stock unit').limit(5);

    const stats = {
      totalProduction,
      productionChange: parseFloat(productionChange),
      activeOrders,
      ordersChange: parseFloat(ordersChange),
      monthlyRevenue,
      revenueChange: parseFloat(revenueChange),
      activeClients,
      clientsChange: parseFloat(clientsChange),
      lowStockProducts
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/recent-activity
// @desc    Get recent activity for dashboard
// @access  Private
router.get('/recent-activity', authenticateToken, async (req, res) => {
  try {
    const activities = [];

    // Get recent orders
    const recentOrders = await Order.find()
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .limit(3);

    recentOrders.forEach(order => {
      activities.push({
        type: 'order',
        title: `Novo pedido #${order.orderNumber}`,
        description: `Pedido de ${order.client?.name || 'Cliente'} - R$ ${order.totalAmount.toFixed(2)}`,
        timestamp: order.createdAt
      });
    });

    // Get recent production entries
    const recentProduction = await ProductionEntry.find()
      .populate('product', 'name')
      .sort({ harvestDate: -1 })
      .limit(3);

    recentProduction.forEach(production => {
      activities.push({
        type: 'production',
        title: 'Nova colheita registrada',
        description: `${production.quantity}kg de ${production.product?.name || 'Produto'}`,
        timestamp: production.harvestDate
      });
    });

    // Get low stock alerts
    const lowStockProducts = await Product.find({
      stock: { $lt: 10 },
      isActive: true
    }).limit(2);

    lowStockProducts.forEach(product => {
      activities.push({
        type: 'alert',
        title: 'Estoque baixo',
        description: `${product.name} - apenas ${product.stock} ${product.unit} restantes`,
        timestamp: new Date()
      });
    });

    // Sort activities by timestamp (most recent first)
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      data: activities.slice(0, 8) // Return only the 8 most recent activities
    });
  } catch (error) {
    console.error('Recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/production-chart
// @desc    Get production chart data
// @access  Private
router.get('/production-chart', authenticateToken, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    let startDate;
    let groupBy;

    // Determine date range and grouping based on period
    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$harvestDate" } };
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$harvestDate" } };
        break;
      case '12m':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m", date: "$harvestDate" } };
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$harvestDate" } };
    }

    const chartData = await ProductionEntry.aggregate([
      {
        $match: {
          harvestDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          total: { $sum: '$quantity' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      data: chartData.map(item => ({
        date: item._id,
        value: item.total
      }))
    });
  } catch (error) {
    console.error('Production chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/revenue-chart
// @desc    Get revenue chart data
// @access  Private
router.get('/revenue-chart', authenticateToken, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    let startDate;
    let groupBy;

    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case '12m':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
    }

    const chartData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: groupBy,
          total: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      data: chartData.map(item => ({
        date: item._id,
        value: item.total
      }))
    });
  } catch (error) {
    console.error('Revenue chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/orders-chart
// @desc    Get orders chart data
// @access  Private
router.get('/orders-chart', authenticateToken, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    let startDate;
    let groupBy;

    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case '12m':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
    }

    const chartData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          total: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      data: chartData.map(item => ({
        date: item._id,
        value: item.total
      }))
    });
  } catch (error) {
    console.error('Orders chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/reports
// @desc    Get reports data
// @access  Private
router.get('/reports', authenticateToken, async (req, res) => {
  try {
    const { period = '30', type = 'all', startDate: queryStartDate, endDate: queryEndDate, category, client } = req.query;
    
    // Use provided dates or calculate from period
    let startDate, endDate;
    if (queryStartDate && queryEndDate) {
      startDate = new Date(queryStartDate);
      endDate = new Date(queryEndDate);
    } else {
      endDate = new Date();
      startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(period));
    }

    // Relatório de vendas
    const salesMatchConditions = {
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $ne: 'cancelled' }
    };
    
    // Add client filter if provided
    if (client) {
      const clientDoc = await Client.findOne({ name: { $regex: client, $options: 'i' } });
      if (clientDoc) {
        salesMatchConditions.client = clientDoc._id;
      }
    }
    
    const salesReport = await Order.aggregate([
      {
        $match: salesMatchConditions
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    // Relatório de produção
    const productionMatchConditions = {
      harvestDate: { $gte: startDate, $lte: endDate }
    };
    
    // Add category filter if provided
    if (category) {
      const categoryProducts = await Product.find({ category: { $regex: category, $options: 'i' } }).select('_id');
      if (categoryProducts.length > 0) {
        productionMatchConditions.product = { $in: categoryProducts.map(p => p._id) };
      }
    }
    
    const productionReport = await ProductionEntry.aggregate([
      {
        $match: productionMatchConditions
      },
      {
        $group: {
          _id: null,
          totalProduction: { $sum: '$quantity' },
          totalEntries: { $sum: 1 },
          averageProduction: { $avg: '$quantity' }
        }
      }
    ]);

    // Relatório de estoque
    const inventoryReport = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          lowStockCount: {
            $sum: {
              $cond: [{ $lt: ['$stock', 10] }, 1, 0]
            }
          }
        }
      }
    ]);

    // Relatório de clientes
    const clientsReport = await Client.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          newClients: { $sum: 1 }
        }
      }
    ]);

    const totalClients = await Client.countDocuments({ status: 'active' });

    const reportData = {
      sales: salesReport[0] || { totalOrders: 0, totalRevenue: 0, averageOrderValue: 0 },
      production: productionReport[0] || { totalProduction: 0, totalEntries: 0, averageProduction: 0 },
      inventory: inventoryReport[0] || { totalProducts: 0, totalStock: 0, lowStockCount: 0 },
      clients: {
        totalClients,
        newClients: clientsReport[0]?.newClients || 0
      },
      period: parseInt(period),
      generatedAt: new Date()
    };

    res.json({
      success: true,
      data: reportData
    });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/dashboard/applications-stats
// @desc    Get applications statistics for dashboard cards
// @access  Private
router.get('/applications-stats', authenticateToken, getApplicationStats);

export default router;