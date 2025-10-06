import ChemicalProduct from '../models/ChemicalProduct.js';
import mongoose from 'mongoose';

/**
 * Controller para gerenciamento de produtos químicos (defensivos e fertilizantes)
 * Responsável por operações CRUD e funcionalidades específicas dos produtos químicos
 */

// Listar todos os produtos químicos ativos
export const getChemicalProducts = async (req, res) => {
  try {
    const { 
      type, 
      activeIngredient, 
      manufacturer, 
      toxicityClass, 
      environmentalClass,
      lowStock,
      nearExpiration,
      expired,
      page = 1, 
      limit = 10,
      search
    } = req.query;

    // Construir filtros de busca
    let filter = { isActive: true };

    if (type) filter.type = type;
    if (activeIngredient) filter.activeIngredient = new RegExp(activeIngredient, 'i');
    if (manufacturer) filter.manufacturer = new RegExp(manufacturer, 'i');
    if (toxicityClass) filter.toxicityClass = toxicityClass;
    if (environmentalClass) filter.environmentalClass = environmentalClass;

    // Filtro de busca geral
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { activeIngredient: new RegExp(search, 'i') },
        { manufacturer: new RegExp(search, 'i') },
        { registrationNumber: new RegExp(search, 'i') }
      ];
    }

    // Filtros especiais
    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$currentStock', '$minStock'] };
    }

    if (nearExpiration === 'true') {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      filter.expirationDate = { $lte: thirtyDaysFromNow, $gte: new Date() };
    }

    if (expired === 'true') {
      filter.expirationDate = { $lt: new Date() };
    }

    // Executar consulta com paginação
    const skip = (page - 1) * limit;
    const products = await ChemicalProduct.find(filter)
      .populate('supplier', 'name contact')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ChemicalProduct.countDocuments(filter);

    res.json({
      success: true,
      data: products,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Erro ao buscar produtos químicos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Buscar produto químico por ID
export const getChemicalProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID do produto inválido'
      });
    }

    const product = await ChemicalProduct.findById(id)
      .populate('supplier', 'name contact email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto químico não encontrado'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Erro ao buscar produto químico:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Criar novo produto químico
export const createChemicalProduct = async (req, res) => {
  try {
    const productData = req.body;

    // Verificar se já existe produto com mesmo número de registro
    const existingProduct = await ChemicalProduct.findOne({
      registrationNumber: productData.registrationNumber,
      isActive: true
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'Já existe um produto com este número de registro'
      });
    }

    const product = new ChemicalProduct(productData);
    await product.save();

    // Popular dados do fornecedor para resposta
    await product.populate('supplier', 'name contact');

    res.status(201).json({
      success: true,
      message: 'Produto químico criado com sucesso',
      data: product
    });
  } catch (error) {
    console.error('Erro ao criar produto químico:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Número de registro já existe'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Atualizar produto químico
export const updateChemicalProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID do produto inválido'
      });
    }

    // Verificar se produto existe
    const existingProduct = await ChemicalProduct.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Produto químico não encontrado'
      });
    }

    // Verificar se número de registro não conflita com outro produto
    if (updateData.registrationNumber && updateData.registrationNumber !== existingProduct.registrationNumber) {
      const duplicateProduct = await ChemicalProduct.findOne({
        registrationNumber: updateData.registrationNumber,
        _id: { $ne: id },
        isActive: true
      });

      if (duplicateProduct) {
        return res.status(400).json({
          success: false,
          message: 'Já existe um produto com este número de registro'
        });
      }
    }

    const product = await ChemicalProduct.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('supplier', 'name contact');

    res.json({
      success: true,
      message: 'Produto químico atualizado com sucesso',
      data: product
    });
  } catch (error) {
    console.error('Erro ao atualizar produto químico:', error);
    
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

// Deletar produto químico (soft delete)
export const deleteChemicalProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID do produto inválido'
      });
    }

    const product = await ChemicalProduct.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto químico não encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Produto químico removido com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar produto químico:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Atualizar estoque do produto químico
export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID do produto inválido'
      });
    }

    if (!quantity || !operation) {
      return res.status(400).json({
        success: false,
        message: 'Quantidade e operação são obrigatórias'
      });
    }

    const product = await ChemicalProduct.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto químico não encontrado'
      });
    }

    const result = await product.updateStock(quantity, operation, reason);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Estoque atualizado com sucesso',
      data: {
        product: result.product,
        previousStock: result.previousStock,
        newStock: result.newStock
      }
    });
  } catch (error) {
    console.error('Erro ao atualizar estoque:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Buscar produtos com estoque baixo
export const getLowStockProducts = async (req, res) => {
  try {
    const products = await ChemicalProduct.findLowStock()
      .populate('supplier', 'name contact');

    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Erro ao buscar produtos com estoque baixo:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Buscar produtos próximos do vencimento
export const getNearExpirationProducts = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const products = await ChemicalProduct.findNearExpiration(parseInt(days))
      .populate('supplier', 'name contact');

    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Erro ao buscar produtos próximos do vencimento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Buscar produtos vencidos
export const getExpiredProducts = async (req, res) => {
  try {
    const products = await ChemicalProduct.findExpired()
      .populate('supplier', 'name contact');

    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Erro ao buscar produtos vencidos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Buscar produtos por tipo
export const getProductsByType = async (req, res) => {
  try {
    const { type } = req.params;
    
    const validTypes = ['defensivo', 'fertilizante', 'herbicida', 'fungicida', 'inseticida', 'acaricida'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de produto inválido'
      });
    }

    const products = await ChemicalProduct.findByType(type)
      .populate('supplier', 'name contact');

    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Erro ao buscar produtos por tipo:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Obter estatísticas dos produtos químicos
export const getChemicalProductsStats = async (req, res) => {
  try {
    const [totalProducts, lowStockCount, nearExpirationCount, expiredCount, typeStats] = await Promise.all([
      ChemicalProduct.countDocuments({ isActive: true }),
      ChemicalProduct.findLowStock().countDocuments(),
      ChemicalProduct.findNearExpiration(30).countDocuments(),
      ChemicalProduct.findExpired().countDocuments(),
      ChemicalProduct.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockCount,
        nearExpirationCount,
        expiredCount,
        typeDistribution: typeStats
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

export default {
  getChemicalProducts,
  getChemicalProductById,
  createChemicalProduct,
  updateChemicalProduct,
  deleteChemicalProduct,
  updateStock,
  getLowStockProducts,
  getNearExpirationProducts,
  getExpiredProducts,
  getProductsByType,
  getChemicalProductsStats
};