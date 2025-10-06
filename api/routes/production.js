import express from 'express';
import ProductionEntry from '../models/ProductionEntry.js';
import Product from '../models/Product.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/production
// @desc    Get all production entries with pagination and filters
// @access  Private (requires production management permission)
router.get('/', requirePermission('production', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      product = '',
      quality = '',
      startDate = '',
      endDate = '',
      minQuantity = '',
      maxQuantity = '',
      sortBy = 'harvestDate',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (search) {
      filter.$or = [
        { notes: { $regex: search, $options: 'i' } },
        { 'harvestedBy.name': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (product) {
      filter.product = product;
    }
    
    if (quality) {
      filter.quality = quality;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.harvestDate = {};
      if (startDate) {
        filter.harvestDate.$gte = new Date(startDate);
      }
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999); // End of day
        filter.harvestDate.$lte = endDateObj;
      }
    }

    // Quantity range filter
    if (minQuantity || maxQuantity) {
      filter.quantity = {};
      if (minQuantity) {
        filter.quantity.$gte = parseFloat(minQuantity);
      }
      if (maxQuantity) {
        filter.quantity.$lte = parseFloat(maxQuantity);
      }
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [entries, total] = await Promise.all([
      ProductionEntry.find(filter)
        .populate('product', 'name type unit')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      ProductionEntry.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        entries,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage,
          hasPrevPage
        }
      }
    });
  } catch (error) {
    console.error('Get production entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/by-product/:productId
// @desc    Get production entries by product
// @access  Private
router.get('/by-product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { limit = 10, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const entries = await ProductionEntry.findByProduct(productId)
      .where('harvestDate').gte(startDate)
      .sort({ harvestDate: -1 })
      .limit(parseInt(limit))
      .populate('product', 'name type unit');

    res.json({
      success: true,
      data: { entries }
    });
  } catch (error) {
    console.error('Get production entries by product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/by-date-range
// @desc    Get production entries by date range
// @access  Private
router.get('/by-date-range', async (req, res) => {
  try {
    const { startDate, endDate, product = '' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Data inicial e final são obrigatórias'
      });
    }

    const filter = product ? { product } : {};
    const entries = await ProductionEntry.findByDateRange(
      new Date(startDate),
      new Date(endDate),
      filter
    ).populate('product', 'name type unit');

    res.json({
      success: true,
      data: { entries }
    });
  } catch (error) {
    console.error('Get production entries by date range error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/by-quality/:quality
// @desc    Get production entries by quality
// @access  Private
router.get('/by-quality/:quality', async (req, res) => {
  try {
    const { quality } = req.params;
    const { limit = 10, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const entries = await ProductionEntry.findByQuality(quality)
      .where('harvestDate').gte(startDate)
      .sort({ harvestDate: -1 })
      .limit(parseInt(limit))
      .populate('product', 'name type unit');

    res.json({
      success: true,
      data: { entries }
    });
  } catch (error) {
    console.error('Get production entries by quality error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/recent
// @desc    Get recent production entries
// @access  Private
router.get('/recent', async (req, res) => {
  try {
    const { days = 7, limit = 10 } = req.query;
    const entries = await ProductionEntry.findRecent(parseInt(days), parseInt(limit))
      .populate('product', 'name type unit');

    res.json({
      success: true,
      data: { entries }
    });
  } catch (error) {
    console.error('Get recent production entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/:id
// @desc    Get production entry by ID
// @access  Private (requires production management permission)
router.get('/:id', requirePermission('production', 'read'), async (req, res) => {
  try {
    const entry = await ProductionEntry.findById(req.params.id)
      .populate('product', 'name type unit');
    
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Entrada de produção não encontrada'
      });
    }

    res.json({
      success: true,
      data: { entry }
    });
  } catch (error) {
    console.error('Get production entry error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de entrada de produção inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/production
// @desc    Create new production entry
// @access  Private (requires production management permission)
router.post('/', requirePermission('production', 'create'), async (req, res) => {
  try {
    const {
      product,
      quantity,
      unit,
      quality,
      date,
      harvestedBy,
      weather,
      temperature,
      humidity,
      harvestArea,
      notes
    } = req.body;

    // Debug logs
    console.log('=== DEBUG CREATE PRODUCTION ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Extracted fields:');
    console.log('- product:', product);
    console.log('- quantity:', quantity);
    console.log('- unit:', unit);
    console.log('- quality:', quality);
    console.log('- date:', date);
    console.log('- harvestedBy:', harvestedBy);
    console.log('================================');

    // Validation
    if (!product || !quantity || !quality || !date || !harvestedBy) {
      console.log('❌ Validation failed:');
      console.log('- product missing:', !product);
      console.log('- quantity missing:', !quantity);
      console.log('- quality missing:', !quality);
      console.log('- date missing:', !date);
      console.log('- harvestedBy missing:', !harvestedBy);
      return res.status(400).json({
        success: false,
        message: 'Produto, quantidade, qualidade, data da colheita e funcionário responsável são obrigatórios'
      });
    }

    // Verify product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(400).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Create new production entry
    const entry = new ProductionEntry({
      product,
      quantity: parseFloat(quantity),
      unit: unit || 'kg', // Default unit
      quality,
      date: new Date(date),
      harvestedBy: harvestedBy, // Should be ObjectId
      weather: weather || 'Ensolarado',
      temperature: temperature || null,
      humidity: humidity || null,
      harvestArea: harvestArea || 'Campo Principal',
      notes: notes?.trim()
    });

    await entry.save();

    // Update product stock automatically when production is created
    // Add the produced quantity to the current stock
    await Product.findByIdAndUpdate(
      product,
      { $inc: { currentStock: parseFloat(quantity) } },
      { new: true }
    );

    // Populate product info for response
    await entry.populate('product', 'name type unit');

    res.status(201).json({
      success: true,
      message: 'Entrada de produção criada com sucesso e estoque atualizado',
      data: { entry }
    });
  } catch (error) {
    console.error('Create production entry error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/production/:id
// @desc    Update production entry
// @access  Private (requires production management permission)
router.put('/:id', requirePermission('production', 'update'), async (req, res) => {
  try {
    const {
      product,
      quantity,
      unit,
      quality,
      date,
      harvestedBy,
      weather,
      temperature,
      humidity,
      harvestArea,
      notes
    } = req.body;
    
    const entryId = req.params.id;

    // Validation
    if (!product || !quantity || !quality || !date || !harvestedBy) {
      return res.status(400).json({
        success: false,
        message: 'Produto, quantidade, qualidade, data da colheita e funcionário responsável são obrigatórios'
      });
    }

    // Check if entry exists
    const existingEntry = await ProductionEntry.findById(entryId);
    if (!existingEntry) {
      return res.status(404).json({
        success: false,
        message: 'Entrada de produção não encontrada'
      });
    }

    // Verify product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(400).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Update entry
    const updateData = {
      product,
      quantity: parseFloat(quantity),
      unit: unit?.trim() || 'kg',
      quality,
      date: new Date(date),
      harvestedBy: harvestedBy, // Should be ObjectId
      weather: weather || 'Ensolarado',
      temperature: temperature || null,
      humidity: humidity || null,
      harvestArea: harvestArea || 'Campo Principal',
      notes: notes?.trim()
    };

    const entry = await ProductionEntry.findByIdAndUpdate(
      entryId,
      updateData,
      { new: true, runValidators: true }
    ).populate('product', 'name type unit');

    res.json({
      success: true,
      message: 'Entrada de produção atualizada com sucesso',
      data: { entry }
    });
  } catch (error) {
    console.error('Update production entry error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de entrada de produção inválido'
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/production/:id
// @desc    Delete production entry
// @access  Private (requires production management permission)
router.delete('/:id', requirePermission('production', 'delete'), async (req, res) => {
  try {
    const entryId = req.params.id;

    // Find and delete entry
    const entry = await ProductionEntry.findByIdAndDelete(entryId);
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Entrada de produção não encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Entrada de produção excluída com sucesso'
    });
  } catch (error) {
    console.error('Delete production entry error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de entrada de produção inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/production/stats/summary
// @desc    Get production statistics
// @access  Private (requires production management permission)
router.get('/stats/summary', requirePermission('production', 'read'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Default to current month if no dates provided
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const [totalEntries, totalQuantity, entriesByProduct, entriesByQuality, recentEntries] = await Promise.all([
      ProductionEntry.countDocuments({
        harvestDate: { $gte: start, $lte: end }
      }),
      ProductionEntry.aggregate([
        {
          $match: {
            harvestDate: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: null,
            totalQuantity: { $sum: '$quantity' }
          }
        }
      ]),
      ProductionEntry.aggregate([
        {
          $match: {
            harvestDate: { $gte: start, $lte: end }
          }
        },
        {
          $lookup: {
            from: 'products',
            localField: 'product',
            foreignField: '_id',
            as: 'productInfo'
          }
        },
        {
          $unwind: '$productInfo'
        },
        {
          $group: {
            _id: '$product',
            productName: { $first: '$productInfo.name' },
            totalQuantity: { $sum: '$quantity' },
            entriesCount: { $sum: 1 },
            avgQuantity: { $avg: '$quantity' }
          }
        },
        {
          $sort: { totalQuantity: -1 }
        }
      ]),
      ProductionEntry.aggregate([
        {
          $match: {
            harvestDate: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: '$quality',
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' }
          }
        },
        {
          $sort: { totalQuantity: -1 }
        }
      ]),
      ProductionEntry.findRecent(7, 5).populate('product', 'name type')
    ]);

    // Calculate daily production for the period
    const dailyProduction = await ProductionEntry.aggregate([
      {
        $match: {
          harvestDate: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$harvestDate' },
            month: { $month: '$harvestDate' },
            day: { $dayOfMonth: '$harvestDate' }
          },
          totalQuantity: { $sum: '$quantity' },
          entriesCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Calculate average daily production
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const avgDailyProduction = totalQuantity[0]?.totalQuantity / totalDays || 0;

    res.json({
      success: true,
      data: {
        period: {
          startDate: start,
          endDate: end
        },
        totalEntries,
        totalQuantity: totalQuantity[0]?.totalQuantity || 0,
        avgDailyProduction: parseFloat(avgDailyProduction.toFixed(2)),
        entriesByProduct,
        entriesByQuality: entriesByQuality.reduce((acc, item) => {
          acc[item._id] = {
            count: item.count,
            totalQuantity: item.totalQuantity
          };
          return acc;
        }, {}),
        dailyProduction,
        recentEntries
      }
    });
  } catch (error) {
    console.error('Get production stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;