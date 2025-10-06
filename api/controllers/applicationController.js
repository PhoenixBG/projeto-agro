import Application from '../models/Application.js';
import AgronomicRecipe from '../models/AgronomicRecipe.js';
import ChemicalProduct from '../models/ChemicalProduct.js';
import mongoose from 'mongoose';

/**
 * Application Controller - Manages agricultural applications
 * Handles CRUD operations and specific application functionalities
 * Controller para gerenciamento de aplicações realizadas
 * Responsável por operações CRUD e funcionalidades específicas das aplicações
 */

/**
 * Get all applications with filtering and pagination
 * Listar todas as aplicações
 */
export const getApplications = async (req, res) => {
  try {
    const { 
      status,
      crop,
      targetPest,
      applicationMethod,
      applicator,
      supervisor,
      technician,
      startDate,
      endDate,
      effectiveness,
      page = 1, 
      limit = 10,
      search
    } = req.query;

    // Build search filters
    // Construir filtros de busca
    let filter = {};

    if (status) filter.status = status;
    if (crop) filter.crop = new RegExp(crop, 'i');
    if (targetPest) filter.targetPest = new RegExp(targetPest, 'i');
    if (applicationMethod) filter.applicationMethod = applicationMethod;
    if (applicator) filter.applicator = applicator;
    if (supervisor) filter.supervisor = supervisor;
    if (technician) filter.technician = technician;
    if (effectiveness) filter.effectiveness = effectiveness;

    // Date filter
    // Filtro de data
    if (startDate || endDate) {
      filter.applicationDate = {};
      if (startDate) filter.applicationDate.$gte = new Date(startDate);
      if (endDate) filter.applicationDate.$lte = new Date(endDate);
    }

    // General search filter
    // Filtro de busca geral
    if (search) {
      filter.$or = [
        { crop: new RegExp(search, 'i') },
        { targetPest: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') },
        { observations: new RegExp(search, 'i') }
      ];
    }

    // Execute query with pagination
    // Executar consulta com paginação
    const skip = (page - 1) * limit;
    const applications = await Application.find(filter)
      .populate('recipe', 'name targetPest crop applicationMethod')
      .populate('products.product', 'name type activeIngredient unit')
      .populate('applicator', 'name email')
      .populate('supervisor', 'name email')
      .populate('technician', 'name email')
      .sort({ applicationDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(filter);

    res.json({
      success: true,
      data: applications,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Erro ao buscar aplicações:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get application by ID with populated data
 * Buscar aplicação por ID
 */
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da aplicação inválido'
      });
    }

    const application = await Application.findById(id)
      .populate('recipe', 'name description targetPest crop applicationMethod products')
      .populate('products.product', 'name type activeIngredient concentration unit cost')
      .populate('applicator', 'name email phone')
      .populate('supervisor', 'name email phone')
      .populate('technician', 'name email phone');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Aplicação não encontrada'
      });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Erro ao buscar aplicação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Create new application with validation and stock management
 * Criar nova aplicação
 */
export const createApplication = async (req, res) => {
  try {
    const applicationData = req.body;

    // Check if recipe exists and is approved
    // Verificar se a receita existe e está aprovada
    if (applicationData.recipe) {
      const recipe = await AgronomicRecipe.findById(applicationData.recipe);
      if (!recipe) {
        return res.status(400).json({
          success: false,
          message: 'Receita agronômica não encontrada'
        });
      }

      if (recipe.status !== 'aprovada') {
        return res.status(400).json({
          success: false,
          message: 'Apenas receitas aprovadas podem ser utilizadas'
        });
      }
    }

    // Check if all products exist and have sufficient stock
    // Verificar se todos os produtos existem e têm estoque suficiente
    if (applicationData.products && applicationData.products.length > 0) {
      for (const productUsed of applicationData.products) {
        const product = await ChemicalProduct.findById(productUsed.product);
        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Produto ${productUsed.product} não encontrado`
          });
        }

        if (!product.isActive) {
          return res.status(400).json({
            success: false,
            message: `Produto ${product.name} está inativo`
          });
        }

        if (product.currentStock < productUsed.totalQuantityUsed) {
          return res.status(400).json({
            success: false,
            message: `Estoque insuficiente para o produto ${product.name}. Disponível: ${product.currentStock} ${product.unit}`
          });
        }
      }
    }

    const application = new Application(applicationData);
    await application.save();

    // Update stock of used products
    // Atualizar estoque dos produtos utilizados
    if (applicationData.products && applicationData.products.length > 0) {
      for (const productUsed of applicationData.products) {
        await ChemicalProduct.findByIdAndUpdate(
          productUsed.product,
          { $inc: { currentStock: -productUsed.totalQuantityUsed } }
        );
      }
    }

    // Populate data for response
    // Popular dados para resposta
    await application.populate([
      { path: 'recipe', select: 'name targetPest crop' },
      { path: 'products.product', select: 'name type unit' },
      { path: 'applicator', select: 'name email' },
      { path: 'supervisor', select: 'name email' },
      { path: 'technician', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Aplicação registrada com sucesso',
      data: application
    });
  } catch (error) {
    console.error('Erro ao criar aplicação:', error);
    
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
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Update application with stock management
 * Atualizar aplicação
 */
export const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da aplicação inválido'
      });
    }

    // Check if application exists
    // Verificar se aplicação existe
    const existingApplication = await Application.findById(id);
    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: 'Aplicação não encontrada'
      });
    }

    // Check if application is already finalized (cannot be edited)
    // Verificar se aplicação já foi finalizada (não pode ser editada)
    if (existingApplication.status === 'finalizada') {
      return res.status(400).json({
        success: false,
        message: 'Aplicações finalizadas não podem ser editadas'
      });
    }

    // If changing used products, check stock
    // Se alterando produtos utilizados, verificar estoque
    if (updateData.products) {
      // Revert stock of previous products
      // Reverter estoque dos produtos anteriores
      for (const productUsed of existingApplication.products) {
        await ChemicalProduct.findByIdAndUpdate(
            productUsed.product,
            { $inc: { currentStock: productUsed.totalQuantityUsed } }
          );
      }

      // Verificar e// Aplicar novos produtos
        for (const productUsed of updateData.products) {
        const product = await ChemicalProduct.findById(productUsed.product);
        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Produto ${productUsed.product} não encontrado`
          });
        }

        if (product.currentStock < productUsed.totalQuantityUsed) {
            return res.status(400).json({
              success: false,
              message: `Estoque insuficiente para o produto ${product.name}`
            });
          }

          await ChemicalProduct.findByIdAndUpdate(
            productUsed.product,
            { $inc: { currentStock: -productUsed.totalQuantityUsed } }
          );
      }
    }

    const application = await Application.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate([
      { path: 'recipe', select: 'name targetPest crop' },
      { path: 'products.product', select: 'name type unit' },
      { path: 'applicator', select: 'name email' },
      { path: 'supervisor', select: 'name email' },
      { path: 'technician', select: 'name email' }
    ]);

    res.json({
      success: true,
      message: 'Aplicação atualizada com sucesso',
      data: application
    });
  } catch (error) {
    console.error('Erro ao atualizar aplicação:', error);
    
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
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Delete application with stock restoration
 * Deletar aplicação
 */
export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da aplicação inválido'
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Aplicação não encontrada'
      });
    }

    // Check if application can be deleted
    // Verificar se aplicação pode ser deletada
    if (application.status === 'finalizada') {
      return res.status(400).json({
        success: false,
        message: 'Aplicações finalizadas não podem ser deletadas'
      });
    }

    // Update stock of used products (restore quantities)
    // Atualizar estoque dos produtos utilizados
    for (const productUsed of application.products) {
      await ChemicalProduct.findByIdAndUpdate(
        productUsed.product,
        { $inc: { currentStock: productUsed.totalQuantityUsed } }
      );
    }

    await Application.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Aplicação removida com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar aplicação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Finalize an application with effectiveness data and observations
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with finalized application data
 */
export const finalizeApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { effectiveness, observations, photos } = req.body;

    // Validate application ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da aplicação inválido'
      });
    }

    // Find application by ID
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Aplicação não encontrada'
      });
    }

    // Check if application is already finalized
    if (application.status === 'finalizada') {
      return res.status(400).json({
        success: false,
        message: 'Aplicação já foi finalizada'
      });
    }

    // Finalize application with provided data
    const result = await application.finalize(effectiveness, observations, photos);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Aplicação finalizada com sucesso',
      data: result.application
    });
  } catch (error) {
    console.error('Erro ao finalizar aplicação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get applications within a specific date range
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with applications in the specified period
 */
export const getApplicationsByPeriod = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate required date parameters
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Data de início e fim são obrigatórias'
      });
    }

    // Find applications within date range with populated references
    const applications = await Application.findByDateRange(
      new Date(startDate),
      new Date(endDate)
    ).populate([
      { path: 'recipe', select: 'name targetPest crop' },
      { path: 'products.product', select: 'name type' },
      { path: 'applicator', select: 'name' }
    ]);

    res.json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    console.error('Erro ao buscar aplicações por período:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get applications filtered by crop type
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with applications for the specified crop
 */
export const getApplicationsByCrop = async (req, res) => {
  try {
    const { crop } = req.params;
    const { startDate, endDate } = req.query;

    // Build filter with crop name (case-insensitive)
    let filter = { crop: new RegExp(crop, 'i') };

    // Add date range filter if provided
    if (startDate || endDate) {
      filter.applicationDate = {};
      if (startDate) filter.applicationDate.$gte = new Date(startDate);
      if (endDate) filter.applicationDate.$lte = new Date(endDate);
    }

    // Find applications with populated references, sorted by date
    const applications = await Application.find(filter)
      .populate('recipe', 'name targetPest')
      .populate('products.product', 'name type')
      .sort({ applicationDate: -1 });

    res.json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    console.error('Erro ao buscar aplicações por cultura:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get applications near their carency period (pre-harvest interval)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with applications near carency period
 */
export const getNearCarencyApplications = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    
    // Find applications approaching carency period with populated data
    const applications = await Application.findNearCarency(parseInt(days))
      .populate('recipe', 'name targetPest crop')
      .populate('products.product', 'name type');

    res.json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    console.error('Erro ao buscar aplicações próximas do período de carência:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get scheduled applications by date range for calendar view
 * Buscar aplicações agendadas por período para visualização no calendário
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with scheduled applications grouped by date
 */
export const getScheduledApplications = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'startDate e endDate são obrigatórios'
      });
    }

    // Build date filter
    const dateFilter = {
      applicationDate: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };

    // Find applications within date range with populated data
    const applications = await Application.find(dateFilter)
      .populate('recipe', 'name targetPest crop applicationMethod')
      .populate('products.product', 'name type activeIngredient')
      .populate('applicator', 'name')
      .populate('supervisor', 'name')
      .populate('technician', 'name')
      .sort({ applicationDate: 1 });

    // Group applications by date for calendar display
    const groupedApplications = applications.reduce((acc, app) => {
      const dateKey = app.applicationDate.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push({
        id: app._id,
        crop: app.crop,
        targetPest: app.targetPest,
        area: app.area,
        status: app.status,
        applicationMethod: app.applicationMethod,
        applicator: app.applicator?.name,
        supervisor: app.supervisor?.name,
        technician: app.technician?.name,
        location: app.location,
        observations: app.observations,
        recipe: app.recipe
      });
      return acc;
    }, {});

    res.json({
      success: true,
      data: groupedApplications,
      count: applications.length
    });
  } catch (error) {
    console.error('Erro ao buscar aplicações agendadas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get upcoming scheduled applications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with upcoming applications
 */
export const getUpcomingApplications = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    // Find upcoming applications within specified days with populated data
    const applications = await Application.findUpcoming(parseInt(days))
      .populate('recipe', 'name targetPest crop')
      .populate('products.product', 'name type');

    res.json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    console.error('Erro ao buscar próximas aplicações:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get comprehensive application statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with application statistics
 */
export const getApplicationStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build date filter for statistics
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.applicationDate = {};
      if (startDate) dateFilter.applicationDate.$gte = new Date(startDate);
      if (endDate) dateFilter.applicationDate.$lte = new Date(endDate);
    }

    // Execute multiple aggregation queries in parallel
    const [totalApplications, completedApplications, pendingApplications, cropStats, effectivenessStats] = await Promise.all([
      Application.countDocuments(dateFilter),
      Application.countDocuments({ ...dateFilter, status: 'finalizada' }),
      Application.countDocuments({ ...dateFilter, status: 'pendente' }),
      // Aggregate applications by crop with count and total cost
      Application.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$crop', count: { $sum: 1 }, totalCost: { $sum: '$totalCost' } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      // Aggregate effectiveness distribution
      Application.aggregate([
        { $match: { ...dateFilter, effectiveness: { $exists: true } } },
        { $group: { _id: '$effectiveness', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalApplications,
        completedApplications,
        pendingApplications,
        cropDistribution: cropStats,
        effectivenessDistribution: effectivenessStats
      }
    });
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Generate comprehensive application report with filters and statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with detailed application report
 */
export const generateApplicationReport = async (req, res) => {
  try {
    const { startDate, endDate, crop, targetPest, format = 'json' } = req.query;

    // Build filter object based on query parameters
    let filter = {};
    if (startDate || endDate) {
      filter.applicationDate = {};
      if (startDate) filter.applicationDate.$gte = new Date(startDate);
      if (endDate) filter.applicationDate.$lte = new Date(endDate);
    }
    if (crop) filter.crop = new RegExp(crop, 'i');
    if (targetPest) filter.targetPest = new RegExp(targetPest, 'i');

    // Find applications with all related data populated
    const applications = await Application.find(filter)
      .populate('recipe', 'name targetPest crop applicationMethod')
      .populate('products.product', 'name type activeIngredient unit cost')
      .populate('applicator', 'name')
      .populate('supervisor', 'name')
      .populate('technician', 'name')
      .sort({ applicationDate: -1 });

    // Calculate summary statistics
    const totalCost = applications.reduce((sum, app) => sum + (app.totalCost || 0), 0);
    const totalArea = applications.reduce((sum, app) => sum + (app.area || 0), 0);
    const avgEffectiveness = applications
      .filter(app => app.effectiveness)
      .reduce((sum, app, _, arr) => sum + app.effectiveness / arr.length, 0);

    // Build comprehensive report structure
    const report = {
      period: { startDate, endDate },
      filters: { crop, targetPest },
      summary: {
        totalApplications: applications.length,
        totalCost,
        totalArea,
        averageEffectiveness: Math.round(avgEffectiveness * 100) / 100
      },
      // Return detailed or summary application data based on format
      applications: format === 'detailed' ? applications : applications.map(app => ({
        id: app._id,
        date: app.applicationDate,
        crop: app.crop,
        targetPest: app.targetPest,
        area: app.area,
        cost: app.totalCost,
        effectiveness: app.effectiveness,
        status: app.status
      }))
    };

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Erro ao gerar relatório:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Export all application controller functions
export default {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  finalizeApplication,
  getApplicationsByPeriod,
  getApplicationsByCrop,
  getNearCarencyApplications,
  getScheduledApplications,
  getUpcomingApplications,
  getApplicationStats,
  generateApplicationReport
};