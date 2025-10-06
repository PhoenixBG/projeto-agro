import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';
import { getProductsWithoutMovements, deleteProduct } from '../controllers/productController.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/products
// @desc    Get all products with pagination and filters
// @access  Private (requires product management permission)
router.get('/', requirePermission('products.read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      type = '',
      isActive = '',
      lowStock = '',
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type) {
      filter.type = type;
    }
    
    if (isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$currentStock', '$minStock'] };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        products,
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
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/active
// @desc    Get all active products (for dropdowns/selects)
// @access  Private
router.get('/active', async (req, res) => {
  try {
    const products = await Product.findActive()
      .select('name type unit currentStock price')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get active products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/low-stock
// @desc    Get products with low stock
// @access  Private
router.get('/low-stock', requirePermission('products.read'), async (req, res) => {
  try {
    const products = await Product.findLowStock()
      .select('name type unit currentStock minStock')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get low stock products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/by-type/:type
// @desc    Get products by type
// @access  Private
router.get('/by-type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const products = await Product.findByType(type)
      .select('name unit currentStock price')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get products by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/without-movements
// @desc    Get products without movements (never sold)
// @access  Private (requires product management permission)
router.get('/without-movements', requirePermission('products_view'), getProductsWithoutMovements);

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Private (requires product management permission)
router.get('/:id', requirePermission('products.read'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Get product error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de produto inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private (requires product management permission)
router.post('/', requirePermission('products.create'), async (req, res) => {
  try {
    // Log detalhado dos dados recebidos para debug
    console.log('📦 === INÍCIO DEBUG CRIAÇÃO PRODUTO ===');
    console.log('📦 Dados recebidos (raw):', JSON.stringify(req.body, null, 2));
    console.log('📦 Headers:', req.headers['content-type']);
    
    const {
      name,
      description,
      category,
      type,
      unit,
      price = 0,
      stock = 0,        // Frontend envia 'stock', mapeamos para 'currentStock'
      currentStock,     // Aceita também currentStock diretamente
      minStock = 0,
      maxStock,
      cost = 0,
      sku,
      barcode,
      supplier,
      location,
      harvestDate,
      expiryDate,
      expirationDate,   // Aceita ambos os formatos
      organicCertified = false,
      qualityGrade = 'A',
      storageConditions,
      notes,
      isActive = true
    } = req.body;

    // Log detalhado de cada campo extraído
    console.log('📦 Campos extraídos:');
    console.log('  - name:', name, '(tipo:', typeof name, ')');
    console.log('  - type:', type, '(tipo:', typeof type, ')');
    console.log('  - category:', category, '(tipo:', typeof category, ')');
    console.log('  - unit:', unit, '(tipo:', typeof unit, ')');
    console.log('  - price:', price, '(tipo:', typeof price, ')');
    console.log('  - stock:', stock, '(tipo:', typeof stock, ')');
    console.log('  - currentStock:', currentStock, '(tipo:', typeof currentStock, ')');
    console.log('  - minStock:', minStock, '(tipo:', typeof minStock, ')');

    // Validação dos campos obrigatórios
    if (!name || !type || !unit) {
      console.log('❌ Validação falhou: campos obrigatórios ausentes');
      console.log('  - name presente:', !!name);
      console.log('  - type presente:', !!type);
      console.log('  - unit presente:', !!unit);
      return res.status(400).json({
        success: false,
        message: 'Nome, tipo e unidade são obrigatórios'
      });
    }

    // Verificar se produto já existe
    const existingProduct = await Product.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      type 
    });
    
    if (existingProduct) {
      console.log('❌ Produto já existe:', name, type);
      return res.status(400).json({
        success: false,
        message: 'Produto já existe com este nome e tipo'
      });
    }

    // Mapear e preparar dados do produto
    const productData = {
      name: name.trim(),
      description: description?.trim(),
      category: category || 'framboesas',
      type,
      unit,
      currentStock: parseFloat(currentStock || stock) || 0,  // Mapeia stock -> currentStock
      minStock: parseFloat(minStock) || 0,
      maxStock: maxStock ? parseFloat(maxStock) : undefined,
      price: parseFloat(price) || 0,
      cost: parseFloat(cost) || 0,
      sku: sku?.trim(),
      barcode: barcode?.trim(),
      supplier: supplier?.trim(),
      location: location?.trim(),
      harvestDate: harvestDate?.trim(),
      expiryDate: expiryDate?.trim(),
      expirationDate: expirationDate ? new Date(expirationDate) : undefined,
      organicCertified: Boolean(organicCertified),
      qualityGrade: qualityGrade || 'A',
      storageConditions: storageConditions?.trim(),
      notes: notes?.trim(),
      isActive: Boolean(isActive)
    };

    console.log('📝 Dados mapeados para criação:', JSON.stringify(productData, null, 2));

    // Validar dados antes de criar o produto
    console.log('🔍 Validando dados contra o modelo Product...');
    
    // Criar novo produto
    const product = new Product(productData);
    
    console.log('🔍 Produto criado em memória, iniciando validação...');
    await product.validate();
    console.log('✅ Validação passou, salvando no banco...');
    
    await product.save();
    console.log('✅ Produto salvo com sucesso:', product._id);
    console.log('📦 === FIM DEBUG CRIAÇÃO PRODUTO ===');

    res.status(201).json({
      success: true,
      message: 'Produto criado com sucesso',
      data: { product }
    });
  } catch (error) {
    console.error('❌ === ERRO DETALHADO ===');
    console.error('❌ Tipo do erro:', error.name);
    console.error('❌ Mensagem:', error.message);
    console.error('❌ Stack:', error.stack);
    
    if (error.name === 'ValidationError') {
      console.log('❌ Erros de validação detalhados:');
      Object.keys(error.errors).forEach(field => {
        const err = error.errors[field];
        console.log(`  - Campo: ${field}`);
        console.log(`    Valor: ${err.value}`);
        console.log(`    Tipo: ${typeof err.value}`);
        console.log(`    Erro: ${err.message}`);
        console.log(`    Tipo de validação: ${err.kind}`);
      });
      
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }
    
    console.log('📦 === FIM DEBUG ERRO ===');

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (requires product management permission)
router.put('/:id', requirePermission('products.update'), async (req, res) => {
  try {
    // Log dos dados recebidos para debug
    console.log('📝 Dados recebidos para atualização de produto:', JSON.stringify(req.body, null, 2));
    
    const {
      name,
      description,
      category,
      type,
      unit,
      price,
      stock,           // Frontend envia 'stock', mapeamos para 'currentStock'
      currentStock,    // Aceita também currentStock diretamente
      minStock,
      maxStock,
      cost,
      sku,
      barcode,
      supplier,
      location,
      harvestDate,
      expiryDate,
      expirationDate,  // Aceita ambos os formatos
      organicCertified,
      qualityGrade,
      storageConditions,
      notes,
      isActive
    } = req.body;
    
    const productId = req.params.id;

    // Validação dos campos obrigatórios
    if (!name || !type || !unit) {
      console.log('❌ Validação falhou: campos obrigatórios ausentes');
      return res.status(400).json({
        success: false,
        message: 'Nome, tipo e unidade são obrigatórios'
      });
    }

    // Verificar se produto existe
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      console.log('❌ Produto não encontrado:', productId);
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Log do ID do produto para debug
    console.log('🔍 ID do produto sendo atualizado:', productId, '(tipo:', typeof productId, ')');
    console.log('🔍 Verificando duplicatas para nome:', name, 'tipo:', type);
    
    // Converter productId para ObjectId se necessário
    const objectId = mongoose.Types.ObjectId.isValid(productId) ? new mongoose.Types.ObjectId(productId) : productId;
    console.log('🔍 ObjectId convertido:', objectId);
    
    // Verificar se nome já está sendo usado por outro produto ATIVO
    // Importante: excluir o próprio produto da verificação usando $ne
    // E considerar apenas produtos ativos (isActive: true)
    const duplicateQuery = { 
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      type: type.trim(),
      _id: { $ne: objectId },
      isActive: true  // Só considerar produtos ativos na verificação de duplicatas
    };
    
    console.log('🔍 Query de verificação de duplicatas:', JSON.stringify(duplicateQuery, null, 2));
    
    const nameExists = await Product.findOne(duplicateQuery);
    
    if (nameExists) {
      console.log('❌ Nome já existe em outro produto:', {
        produtoExistente: {
          id: nameExists._id,
          nome: nameExists.name,
          tipo: nameExists.type
        },
        produtoSendoAtualizado: {
          id: productId,
          nome: name,
          tipo: type
        }
      });
      return res.status(400).json({
        success: false,
        message: 'Já existe outro produto com este nome e tipo'
      });
    }
    
    console.log('✅ Validação de duplicatas passou - produto pode ser atualizado');

    // Mapear e preparar dados de atualização
    const updateData = {
      name: name.trim(),
      description: description?.trim(),
      category: category,
      type,
      unit,
      minStock: parseFloat(minStock) || 0,
      price: parseFloat(price) || 0,
      cost: parseFloat(cost) || 0,
      sku: sku?.trim(),
      barcode: barcode?.trim(),
      supplier: supplier?.trim(),
      location: location?.trim(),
      harvestDate: harvestDate?.trim(),
      expiryDate: expiryDate?.trim(),
      organicCertified: organicCertified !== undefined ? Boolean(organicCertified) : undefined,
      qualityGrade: qualityGrade,
      storageConditions: storageConditions?.trim(),
      notes: notes?.trim(),
      isActive: isActive !== undefined ? Boolean(isActive) : undefined
    };

    // Mapear stock -> currentStock se fornecido
    if (currentStock !== undefined || stock !== undefined) {
      updateData.currentStock = parseFloat(currentStock || stock) || 0;
    }

    // Tratar campos opcionais
    if (maxStock !== undefined) {
      updateData.maxStock = maxStock ? parseFloat(maxStock) : null;
    }

    if (expirationDate !== undefined) {
      updateData.expirationDate = expirationDate ? new Date(expirationDate) : null;
    }

    // Remover campos undefined para não sobrescrever valores existentes
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    console.log('📝 Dados mapeados para atualização:', JSON.stringify(updateData, null, 2));

    const product = await Product.findByIdAndUpdate(
      productId,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('✅ Produto atualizado com sucesso:', product._id);

    res.json({
      success: true,
      message: 'Produto atualizado com sucesso',
      data: { product }
    });
  } catch (error) {
    console.error('❌ Erro ao atualizar produto:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de produto inválido'
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      console.log('❌ Erros de validação:', errors);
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

// @route   PUT /api/products/:id/stock
// @desc    Update product stock
// @access  Private (requires stock management permission)
router.put('/:id/stock', requirePermission('stock.update'), async (req, res) => {
  try {
    const { quantity, operation, reason = '' } = req.body;
    const productId = req.params.id;

    // Validation
    if (!quantity || !operation) {
      return res.status(400).json({
        success: false,
        message: 'Quantidade e operação são obrigatórias'
      });
    }

    if (!['add', 'subtract', 'set'].includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Operação deve ser: add, subtract ou set'
      });
    }

    const parsedQuantity = parseFloat(quantity);
    if (isNaN(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantidade deve ser um número positivo'
      });
    }

    // Find product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Update stock based on operation
    const result = await product.updateStock(parsedQuantity, operation, reason);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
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
    console.error('Update stock error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de produto inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (soft delete - deactivate)
// @access  Private (requires product management permission)
router.delete('/:id', requirePermission('products.delete'), deleteProduct);

// @route   GET /api/products/without-movements
// @desc    Get products without movements (never sold)
// @access  Private (requires product management permission)
router.get('/without-movements', requirePermission('products.read'), getProductsWithoutMovements);

// @route   GET /api/products/stats/summary
// @desc    Get products statistics
// @access  Private (requires product management permission)
router.get('/stats/summary', requirePermission('products.read'), async (req, res) => {
  try {
    const [totalProducts, activeProducts, lowStockProducts, productsByType] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ $expr: { $lte: ['$currentStock', '$minStock'] } }),
      Product.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            totalValue: { $sum: { $multiply: ['$currentStock', '$price'] } }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    // Calculate total inventory value
    const totalInventoryValue = await Product.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ['$currentStock', '$price'] } }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        lowStockProducts,
        totalInventoryValue: totalInventoryValue[0]?.totalValue || 0,
        productsByType: productsByType.reduce((acc, item) => {
          acc[item._id] = {
            count: item.count,
            totalValue: item.totalValue
          };
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get products stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;