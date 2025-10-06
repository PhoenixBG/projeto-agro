const Production = require('../models/Production');
const Product = require('../models/Product');
const User = require('../models/User');

/**
 * Production Controller - Handles all production-related operations
 * Manages CRUD operations for production records, batch tracking, and production statistics
 */

// Get all production records with pagination and filtering
const getAllProductions = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, productId, startDate, endDate, batchNumber } = req.query;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (productId) filter.product = productId;
    if (batchNumber) filter.batchNumber = { $regex: batchNumber, $options: 'i' };
    if (startDate || endDate) {
      filter.startDate = {};
      if (startDate) filter.startDate.$gte = new Date(startDate);
      if (endDate) filter.startDate.$lte = new Date(endDate);
    }

    const productions = await Production.find(filter)
      .populate('product', 'name category unit')
      .populate('supervisor', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Production.countDocuments(filter);

    res.json({
      success: true,
      data: productions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Error fetching productions:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get production by ID
const getProductionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const production = await Production.findById(id)
      .populate('product', 'name category unit price')
      .populate('supervisor', 'name email phone')
      .populate('qualityChecks.inspector', 'name email');

    if (!production) {
      return res.status(404).json({
        success: false,
        message: 'Registro de produção não encontrado'
      });
    }

    res.json({
      success: true,
      data: production
    });
  } catch (error) {
    console.error('Error fetching production:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Create new production record
const createProduction = async (req, res) => {
  try {
    const {
      product,
      batchNumber,
      plannedQuantity,
      startDate,
      estimatedEndDate,
      supervisor,
      location,
      notes,
      materials
    } = req.body;

    // Validate required fields
    if (!product || !batchNumber || !plannedQuantity || !startDate || !supervisor) {
      return res.status(400).json({
        success: false,
        message: 'Produto, número do lote, quantidade planejada, data de início e supervisor são obrigatórios'
      });
    }

    // Verify product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Verify supervisor exists
    const supervisorExists = await User.findById(supervisor);
    if (!supervisorExists) {
      return res.status(404).json({
        success: false,
        message: 'Supervisor não encontrado'
      });
    }

    // Check if batch number already exists
    const existingBatch = await Production.findOne({ batchNumber });
    if (existingBatch) {
      return res.status(400).json({
        success: false,
        message: 'Número do lote já existe'
      });
    }

    // Create production record
    const production = new Production({
      product,
      batchNumber,
      plannedQuantity,
      actualQuantity: 0,
      startDate: new Date(startDate),
      estimatedEndDate: estimatedEndDate ? new Date(estimatedEndDate) : undefined,
      supervisor,
      location,
      notes,
      materials: materials || [],
      status: 'planned'
    });

    await production.save();

    // Populate production data for response
    await production.populate('product', 'name category unit');
    await production.populate('supervisor', 'name email');

    res.status(201).json({
      success: true,
      message: 'Registro de produção criado com sucesso',
      data: production
    });
  } catch (error) {
    console.error('Error creating production:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Update production record
const updateProduction = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      actualQuantity,
      status,
      endDate,
      notes,
      location,
      materials,
      qualityScore,
      defectiveQuantity
    } = req.body;

    const production = await Production.findById(id);
    if (!production) {
      return res.status(404).json({
        success: false,
        message: 'Registro de produção não encontrado'
      });
    }

    // Update allowed fields
    if (actualQuantity !== undefined) production.actualQuantity = actualQuantity;
    if (status) production.status = status;
    if (endDate) production.endDate = new Date(endDate);
    if (notes !== undefined) production.notes = notes;
    if (location) production.location = location;
    if (materials) production.materials = materials;
    if (qualityScore !== undefined) production.qualityScore = qualityScore;
    if (defectiveQuantity !== undefined) production.defectiveQuantity = defectiveQuantity;

    // Calculate efficiency if production is completed
    if (status === 'completed' && actualQuantity) {
      production.efficiency = (actualQuantity / production.plannedQuantity) * 100;
      
      // Update product stock if not already updated
      if (!production.stockUpdated) {
        const validQuantity = actualQuantity - (defectiveQuantity || 0);
        await Product.findByIdAndUpdate(
          production.product,
          { $inc: { stock: validQuantity } }
        );
        production.stockUpdated = true;
      }
    }

    production.updatedAt = new Date();
    await production.save();

    await production.populate('product', 'name category unit');
    await production.populate('supervisor', 'name email');

    res.json({
      success: true,
      message: 'Registro de produção atualizado com sucesso',
      data: production
    });
  } catch (error) {
    console.error('Error updating production:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Delete production record
const deleteProduction = async (req, res) => {
  try {
    const { id } = req.params;

    const production = await Production.findById(id);
    if (!production) {
      return res.status(404).json({
        success: false,
        message: 'Registro de produção não encontrado'
      });
    }

    // Check if production is in progress or completed
    if (production.status === 'in_progress' || production.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir produção em andamento ou concluída'
      });
    }

    await Production.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Registro de produção excluído com sucesso'
    });
  } catch (error) {
    console.error('Error deleting production:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Start production
const startProduction = async (req, res) => {
  try {
    const { id } = req.params;
    const { actualStartDate } = req.body;

    const production = await Production.findById(id);
    if (!production) {
      return res.status(404).json({
        success: false,
        message: 'Registro de produção não encontrado'
      });
    }

    if (production.status !== 'planned') {
      return res.status(400).json({
        success: false,
        message: 'Produção deve estar no status "planejada" para ser iniciada'
      });
    }

    production.status = 'in_progress';
    production.actualStartDate = actualStartDate ? new Date(actualStartDate) : new Date();
    production.updatedAt = new Date();

    await production.save();

    await production.populate('product', 'name category unit');
    await production.populate('supervisor', 'name email');

    res.json({
      success: true,
      message: 'Produção iniciada com sucesso',
      data: production
    });
  } catch (error) {
    console.error('Error starting production:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Add quality check
const addQualityCheck = async (req, res) => {
  try {
    const { id } = req.params;
    const { inspector, score, notes, checkDate } = req.body;

    if (!inspector || score === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Inspetor e pontuação são obrigatórios'
      });
    }

    const production = await Production.findById(id);
    if (!production) {
      return res.status(404).json({
        success: false,
        message: 'Registro de produção não encontrado'
      });
    }

    // Verify inspector exists
    const inspectorExists = await User.findById(inspector);
    if (!inspectorExists) {
      return res.status(404).json({
        success: false,
        message: 'Inspetor não encontrado'
      });
    }

    const qualityCheck = {
      inspector,
      score,
      notes,
      checkDate: checkDate ? new Date(checkDate) : new Date()
    };

    production.qualityChecks.push(qualityCheck);
    
    // Update overall quality score (average of all checks)
    const totalScore = production.qualityChecks.reduce((sum, check) => sum + check.score, 0);
    production.qualityScore = totalScore / production.qualityChecks.length;
    
    production.updatedAt = new Date();
    await production.save();

    await production.populate('qualityChecks.inspector', 'name email');

    res.json({
      success: true,
      message: 'Verificação de qualidade adicionada com sucesso',
      data: production
    });
  } catch (error) {
    console.error('Error adding quality check:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get production statistics
const getProductionStats = async (req, res) => {
  try {
    const { startDate, endDate, productId } = req.query;
    
    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.startDate = {};
      if (startDate) dateFilter.startDate.$gte = new Date(startDate);
      if (endDate) dateFilter.startDate.$lte = new Date(endDate);
    }

    if (productId) {
      dateFilter.product = productId;
    }

    // Get production counts by status
    const statusStats = await Production.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalPlanned: { $sum: '$plannedQuantity' },
          totalActual: { $sum: '$actualQuantity' }
        }
      }
    ]);

    // Get efficiency statistics
    const efficiencyStats = await Production.aggregate([
      { $match: { ...dateFilter, status: 'completed' } },
      {
        $group: {
          _id: null,
          averageEfficiency: { $avg: '$efficiency' },
          totalProduced: { $sum: '$actualQuantity' },
          totalPlanned: { $sum: '$plannedQuantity' },
          averageQuality: { $avg: '$qualityScore' }
        }
      }
    ]);

    // Get production by product
    const productionByProduct = await Production.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$product',
          totalProduced: { $sum: '$actualQuantity' },
          totalPlanned: { $sum: '$plannedQuantity' },
          batches: { $sum: 1 }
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
          totalProduced: 1,
          totalPlanned: 1,
          batches: 1,
          efficiency: {
            $multiply: [
              { $divide: ['$totalProduced', '$totalPlanned'] },
              100
            ]
          }
        }
      }
    ]);

    // Get monthly production trend
    const monthlyProduction = await Production.aggregate([
      { $match: { ...dateFilter, status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$endDate' },
            month: { $month: '$endDate' }
          },
          totalProduced: { $sum: '$actualQuantity' },
          batches: { $sum: 1 },
          averageEfficiency: { $avg: '$efficiency' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        statusStats,
        efficiency: efficiencyStats[0] || {
          averageEfficiency: 0,
          totalProduced: 0,
          totalPlanned: 0,
          averageQuality: 0
        },
        productionByProduct,
        monthlyProduction
      }
    });
  } catch (error) {
    console.error('Error fetching production stats:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get active productions
const getActiveProductions = async (req, res) => {
  try {
    const productions = await Production.find({ 
      status: { $in: ['planned', 'in_progress'] } 
    })
      .populate('product', 'name category unit')
      .populate('supervisor', 'name email')
      .sort({ startDate: 1 })
      .limit(50);

    res.json({
      success: true,
      data: productions
    });
  } catch (error) {
    console.error('Error fetching active productions:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

module.exports = {
  getAllProductions,
  getProductionById,
  createProduction,
  updateProduction,
  deleteProduction,
  startProduction,
  addQualityCheck,
  getProductionStats,
  getActiveProductions
};