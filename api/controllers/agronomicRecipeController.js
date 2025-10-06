import AgronomicRecipe from '../models/AgronomicRecipe.js';
import ChemicalProduct from '../models/ChemicalProduct.js';
import mongoose from 'mongoose';

/**
 * Agronomic Recipe Controller - Manages agricultural recipes
 * Handles CRUD operations and specific recipe functionalities
 * Controller para gerenciamento de receitas agronômicas
 * Responsável por operações CRUD e funcionalidades específicas das receitas
 */

/**
 * Get all agronomic recipes with filtering, pagination and search capabilities
 * @param {Object} req - Express request object with query parameters
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with recipes list and pagination info
 */
export const getAgronomicRecipes = async (req, res) => {
  try {
    const { 
      status,
      targetPest,
      crop,
      growthStage,
      applicationMethod,
      technician,
      approved,
      page = 1, 
      limit = 10,
      search
    } = req.query;

    // Build search filters based on query parameters
    let filter = { isActive: true };

    if (status) filter.status = status;
    if (targetPest) filter.targetPest = new RegExp(targetPest, 'i');
    if (crop) filter.crop = new RegExp(crop, 'i');
    if (growthStage) filter.growthStage = growthStage;
    if (applicationMethod) filter.applicationMethod = applicationMethod;
    if (technician) filter.technician = technician;
    if (approved !== undefined) filter.approved = approved === 'true';

    // General search filter across multiple fields
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { targetPest: new RegExp(search, 'i') },
        { crop: new RegExp(search, 'i') }
      ];
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const recipes = await AgronomicRecipe.find(filter)
      .populate('products.product', 'name type activeIngredient unit currentStock')
      .populate('technician', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AgronomicRecipe.countDocuments(filter);

    res.json({
      success: true,
      data: recipes,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Erro ao buscar receitas agronômicas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get a specific agronomic recipe by ID with populated product and technician data
 * @param {Object} req - Express request object with recipe ID in params
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with recipe data or error message
 */
export const getAgronomicRecipeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id)
      .populate('products.product', 'name type activeIngredient concentration unit currentStock cost')
      .populate('technician', 'name email phone')
      .populate('approvedBy', 'name email');

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    res.json({
      success: true,
      data: recipe
    });
  } catch (error) {
    console.error('Erro ao buscar receita agronômica:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Create a new agronomic recipe with product validation
 * @param {Object} req - Express request object with recipe data in body
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with created recipe or error message
 */
export const createAgronomicRecipe = async (req, res) => {
  try {
    const recipeData = req.body;

    // Verify that all products exist and are active
    if (recipeData.products && recipeData.products.length > 0) {
      const productIds = recipeData.products.map(p => p.product);
      const existingProducts = await ChemicalProduct.find({
        _id: { $in: productIds },
        isActive: true
      });

      if (existingProducts.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          message: 'Um ou mais produtos não foram encontrados ou estão inativos'
        });
      }
    }

    const recipe = new AgronomicRecipe(recipeData);
    await recipe.save();

    // Populate data for response
    await recipe.populate([
      { path: 'products.product', select: 'name type activeIngredient unit' },
      { path: 'technician', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Receita agronômica criada com sucesso',
      data: recipe
    });
  } catch (error) {
    console.error('Erro ao criar receita agronômica:', error);
    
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
 * Update an existing agronomic recipe with validation checks
 * @param {Object} req - Express request object with recipe ID and update data
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with updated recipe or error message
 */
export const updateAgronomicRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    // Check if recipe exists
    const existingRecipe = await AgronomicRecipe.findById(id);
    if (!existingRecipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    // Check if recipe is already approved (cannot be edited)
    if (existingRecipe.approved && existingRecipe.status === 'aprovada') {
      return res.status(400).json({
        success: false,
        message: 'Receitas aprovadas não podem ser editadas. Crie uma nova versão.'
      });
    }

    // Verify products if they were changed
    if (updateData.products && updateData.products.length > 0) {
      const productIds = updateData.products.map(p => p.product);
      const existingProducts = await ChemicalProduct.find({
        _id: { $in: productIds },
        isActive: true
      });

      if (existingProducts.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          message: 'Um ou mais produtos não foram encontrados ou estão inativos'
        });
      }
    }

    const recipe = await AgronomicRecipe.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate([
      { path: 'products.product', select: 'name type activeIngredient unit' },
      { path: 'technician', select: 'name email' }
    ]);

    res.json({
      success: true,
      message: 'Receita agronômica atualizada com sucesso',
      data: recipe
    });
  } catch (error) {
    console.error('Erro ao atualizar receita agronômica:', error);
    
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
 * Delete an agronomic recipe using soft delete (sets isActive to false)
 * @param {Object} req - Express request object with recipe ID in params
 * @param {Object} res - Express response object
 * @returns {Object} JSON response confirming deletion or error message
 */
export const deleteAgronomicRecipe = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    // Check if recipe is being used in active applications
    // TODO: Implement verification when Application model is ready

    await AgronomicRecipe.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Receita agronômica removida com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar receita agronômica:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Approve an agronomic recipe by authorized personnel
 * @param {Object} req - Express request object with recipe ID and approval data
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with approved recipe or error message
 */
export const approveRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const { approvedBy, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    const result = await recipe.approve(approvedBy, notes);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Receita aprovada com sucesso',
      data: result.recipe
    });
  } catch (error) {
    console.error('Erro ao aprovar receita:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Reject an agronomic recipe with reason
 * @param {Object} req - Express request object with recipe ID and rejection data
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with rejected recipe or error message
 */
export const rejectRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectedBy, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Motivo da rejeição é obrigatório'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    const result = await recipe.reject(rejectedBy, reason);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Receita rejeitada com sucesso',
      data: result.recipe
    });
  } catch (error) {
    console.error('Erro ao rejeitar receita:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Create a new version of an existing agronomic recipe
 * @param {Object} req - Express request object with recipe ID and version data
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with new recipe version or error message
 */
export const createNewVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const { changes, createdBy } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    const result = await recipe.createNewVersion(changes, createdBy);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Populate data for the new version
    await result.newVersion.populate([
      { path: 'products.product', select: 'name type activeIngredient unit' },
      { path: 'technician', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Nova versão da receita criada com sucesso',
      data: result.newVersion
    });
  } catch (error) {
    console.error('Erro ao criar nova versão:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Check product availability for a specific agronomic recipe
 * @param {Object} req - Express request object with recipe ID in params
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with availability status and product details
 */
export const checkProductAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id)
      .populate('products.product', 'name currentStock minStock unit');

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    const availability = recipe.checkProductAvailability();

    res.json({
      success: true,
      data: {
        available: availability.available,
        products: availability.products,
        unavailableProducts: availability.unavailableProducts
      }
    });
  } catch (error) {
    console.error('Erro ao verificar disponibilidade:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Check weather compatibility for a specific agronomic recipe
 * @param {Object} req - Express request object with recipe ID and weather conditions
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with compatibility assessment
 */
export const checkWeatherCompatibility = async (req, res) => {
  try {
    const { id } = req.params;
    const { temperature, humidity, windSpeed, precipitation } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    const weatherConditions = { temperature, humidity, windSpeed, precipitation };
    const compatibility = recipe.checkWeatherCompatibility(weatherConditions);

    res.json({
      success: true,
      data: compatibility
    });
  } catch (error) {
    console.error('Erro ao verificar compatibilidade climática:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get agronomic recipes filtered by crop type
 * @param {Object} req - Express request object with crop name in params
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with filtered recipes by crop
 */
export const getRecipesByCrop = async (req, res) => {
  try {
    const { crop } = req.params;
    const { approved } = req.query;

    let filter = { crop: new RegExp(crop, 'i'), isActive: true };
    if (approved !== undefined) {
      filter.approved = approved === 'true';
    }

    const recipes = await AgronomicRecipe.find(filter)
      .populate('products.product', 'name type activeIngredient')
      .populate('technician', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: recipes,
      count: recipes.length
    });
  } catch (error) {
    console.error('Erro ao buscar receitas por cultura:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Submit an agronomic recipe for approval
 * Changes recipe status from 'rascunho' to 'pendente_aprovacao'
 * @param {Object} req - Express request object with recipe ID in params
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with updated recipe or error message
 */
export const submitForApproval = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID da receita inválido'
      });
    }

    const recipe = await AgronomicRecipe.findById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receita agronômica não encontrada'
      });
    }

    // Verificar se a receita está em status 'rascunho'
    if (recipe.status !== 'rascunho') {
      return res.status(400).json({
        success: false,
        message: `Apenas receitas em rascunho podem ser enviadas para aprovação. Status atual: ${recipe.status}`
      });
    }

    // Validar se a receita tem todos os campos obrigatórios preenchidos
    if (!recipe.name || !recipe.targetPest || !recipe.crop || !recipe.growthStage || 
        !recipe.applicationMethod || !recipe.products || recipe.products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'A receita deve ter todos os campos obrigatórios preenchidos antes de ser enviada para aprovação'
      });
    }

    // Atualizar status para 'pendente_aprovacao'
    recipe.status = 'pendente_aprovacao';
    await recipe.save();

    // Populate data for response
    await recipe.populate([
      { path: 'products.product', select: 'name type activeIngredient unit' },
      { path: 'technician', select: 'name email' }
    ]);

    res.json({
      success: true,
      message: 'Receita enviada para aprovação com sucesso',
      data: recipe
    });
  } catch (error) {
    console.error('Erro ao enviar receita para aprovação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

/**
 * Get comprehensive statistics about agronomic recipes
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with recipe statistics and crop distribution
 */
export const getRecipeStats = async (req, res) => {
  try {
    const [totalRecipes, approvedRecipes, pendingRecipes, rejectedRecipes, cropStats] = await Promise.all([
      AgronomicRecipe.countDocuments({ isActive: true }),
      AgronomicRecipe.countDocuments({ isActive: true, approved: true, status: 'aprovada' }),
      AgronomicRecipe.countDocuments({ isActive: true, status: 'pendente' }),
      AgronomicRecipe.countDocuments({ isActive: true, status: 'rejeitada' }),
      AgronomicRecipe.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$crop', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalRecipes,
        approvedRecipes,
        pendingRecipes,
        rejectedRecipes,
        cropDistribution: cropStats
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

// Export all controller functions for use in routes
export default {
  getAgronomicRecipes,
  getAgronomicRecipeById,
  createAgronomicRecipe,
  updateAgronomicRecipe,
  deleteAgronomicRecipe,
  approveRecipe,
  rejectRecipe,
  submitForApproval,
  createNewVersion,
  checkProductAvailability,
  checkWeatherCompatibility,
  getRecipesByCrop,
  getRecipeStats
};