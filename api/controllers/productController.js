import Product from '../models/Product.js';

/**
 * Product Controller
 * Handles all product management operations including CRUD operations
 * Manages product inventory, pricing, and categorization
 * Provides functionality for product search, filtering, and statistics
 */

/**
 * Get all products with pagination and filtering
 * Returns a list of products with optional filtering by category, status, and search
 * @param {Object} req - Express request object with query parameters
 * @param {Object} res - Express response object
 */
export const getAllProducts = async (req, res) => {
  try {
    console.log('🔍 [DEBUG] Requisição de listagem de produtos:', req.query);
    
    const {
      page = 1,
      limit = 10,
      category,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object based on query parameters
    const filter = {};
    console.log('🔍 [DEBUG] Query inicial:', filter);
    
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    // Add search functionality for name and description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination values
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    console.log('🔍 [DEBUG] Query final para busca:', filter);
    console.log('🔍 [DEBUG] Parâmetros de paginação:', { page, limit, sortBy, sortOrder });
    
    // Execute query with pagination
    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const total = await Product.countDocuments(filter);
    
    console.log('✅ [DEBUG] Produtos encontrados:', products.length, 'de', total, 'total');
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get product by ID
 * Returns detailed information about a specific product
 * @param {Object} req - Express request object with product ID parameter
 * @param {Object} res - Express response object
 */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find product by ID
    const product = await Product.findById(id);
    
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
    console.error('Get product by ID error:', error);
    
    // Handle invalid ObjectId format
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
};

/**
 * Create new product
 * Creates a new product with validation and inventory initialization
 * @param {Object} req - Express request object containing product data
 * @param {Object} res - Express response object
 */
export const createProduct = async (req, res) => {
  try {
    console.log('🔍 [DEBUG] Dados recebidos para criação de produto:', req.body);
    
    const {
      name,
      description,
      type = 'framboesa',
      category,
      unit = 'kg',
      price,
      cost,
      minStock = 10,
      maxStock = 100,
      currentStock = 0,
      location,
      expirationDate,
      supplier,
      sku,
      barcode,
      harvestDate,
      organicCertified = true,
      qualityGrade = 'A',
      storageConditions = 'Refrigerado 2-4°C',
      notes,
      isActive = true
    } = req.body;
    
    console.log('🔍 [DEBUG] Campos extraídos:', {
      name, type, price, currentStock, minStock, maxStock
    });

    // Input validation
    if (!name || !type || !unit) {
      return res.status(400).json({
        success: false,
        message: 'Nome, tipo e unidade são obrigatórios'
      });
    }

    // Price validation
    if (price !== undefined && price < 0) {
      return res.status(400).json({
        success: false,
        message: 'Preço não pode ser negativo'
      });
    }

    if (cost !== undefined && cost < 0) {
      return res.status(400).json({
        success: false,
        message: 'Custo não pode ser negativo'
      });
    }

    // Stock validation
    if (minStock < 0 || currentStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Estoque não pode ser negativo'
      });
    }

    // Verificar se já existe um produto com o mesmo nome e tipo
    console.log('🔍 [DEBUG] Verificando produto existente com nome:', name.trim(), 'e tipo:', type);
    const existingProduct = await Product.findOne({ 
      name: name.trim(),
      type: type
    });
    
    if (existingProduct) {
      console.log('❌ [DEBUG] Produto já existe:', existingProduct._id);
      return res.status(400).json({
        success: false,
        message: 'Já existe um produto com este nome e tipo'
      });
    }
    
    console.log('✅ [DEBUG] Produto não existe, prosseguindo com criação');

    // Criar o produto
    const productData = {
      name: name.trim(),
      description: description?.trim(),
      type,
      category,
      unit,
      price: parseFloat(price) || 0,
      cost: parseFloat(cost) || 0,
      minStock: parseInt(minStock) || 10,
      maxStock: parseInt(maxStock) || 100,
      currentStock: parseInt(currentStock) || 0,
      location: location?.trim(),
      expirationDate: expirationDate ? new Date(expirationDate) : undefined,
      supplier,
      sku: sku?.trim(),
      barcode: barcode?.trim(),
      harvestDate: harvestDate ? new Date(harvestDate) : undefined,
      organicCertified,
      qualityGrade,
      storageConditions: storageConditions?.trim(),
      notes: notes?.trim(),
      isActive
    };
    
    console.log('🔍 [DEBUG] Dados do produto a ser criado:', productData);
    
    const product = new Product(productData);
    const savedProduct = await product.save();
    
    console.log('✅ [DEBUG] Produto criado com sucesso:', savedProduct._id);

    res.status(201).json({
      success: true,
      message: 'Produto criado com sucesso',
      data: { product: savedProduct }
    });
  } catch (error) {
    console.error('Create product error:', error);
    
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
};

/**
 * Update product
 * Updates product information with validation
 * @param {Object} req - Express request object with product ID and update data
 * @param {Object} res - Express response object
 */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      category,
      unit,
      price,
      costPrice,
      minStock,
      currentStock,
      isActive
    } = req.body;

    // Find product to update
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Check if name is being changed and if it's already in use
    if (name && name.toLowerCase() !== product.name.toLowerCase()) {
      const existingProduct = await Product.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: id }
      });
      
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'Produto já existe com este nome'
        });
      }
    }

    // Validate numeric fields
    if (price !== undefined && price < 0) {
      return res.status(400).json({
        success: false,
        message: 'Preço não pode ser negativo'
      });
    }

    if (costPrice !== undefined && costPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Preço de custo não pode ser negativo'
      });
    }

    if (minStock !== undefined && minStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Estoque mínimo não pode ser negativo'
      });
    }

    if (currentStock !== undefined && currentStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Estoque atual não pode ser negativo'
      });
    }

    // Update product fields
    if (name) product.name = name.trim();
    if (description !== undefined) product.description = description?.trim();
    if (category) product.category = category.trim();
    if (unit) product.unit = unit.trim();
    if (price !== undefined) product.price = price;
    if (costPrice !== undefined) product.costPrice = costPrice;
    if (minStock !== undefined) product.minStock = minStock;
    if (currentStock !== undefined) product.currentStock = currentStock;
    if (isActive !== undefined) product.isActive = isActive;

    await product.save();

    res.json({
      success: true,
      message: 'Produto atualizado com sucesso',
      data: { product }
    });
  } catch (error) {
    console.error('Update product error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de produto inválido'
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
};

/**
 * Delete product
 * Soft delete product by setting isActive to false
 * Validates referential integrity before deletion
 * @param {Object} req - Express request object with product ID parameter
 * @param {Object} res - Express response object
 */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Find product to delete
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Import Order model dynamically to avoid circular dependency
    const { default: Order } = await import('../models/Order.js');
    
    // Check if product is being used in active orders
    const activeOrdersWithProduct = await Order.find({
      'items.product': id,
      status: { $nin: ['Cancelado', 'Entregue'] } // Exclude cancelled and delivered orders
    }).countDocuments();

    if (activeOrdersWithProduct > 0) {
      return res.status(400).json({
        success: false,
        message: `Não é possível excluir o produto. Ele está sendo usado em ${activeOrdersWithProduct} pedido(s) ativo(s).`,
        code: 'PRODUCT_IN_USE'
      });
    }

    // Check if product has recent stock movements (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Import StockMovement model if it exists
    try {
      const { default: StockMovement } = await import('../models/StockMovement.js');
      const recentMovements = await StockMovement.find({
        product: id,
        createdAt: { $gte: thirtyDaysAgo }
      }).countDocuments();

      if (recentMovements > 0) {
        return res.status(400).json({
          success: false,
          message: `Não é possível excluir o produto. Ele possui ${recentMovements} movimentação(ões) de estoque nos últimos 30 dias.`,
          code: 'PRODUCT_HAS_RECENT_MOVEMENTS'
        });
      }
    } catch (importError) {
      // StockMovement model doesn't exist, skip this validation
      console.log('StockMovement model not found, skipping movement validation');
    }

    // Soft delete by setting isActive to false using findByIdAndUpdate to avoid validation issues
    await Product.findByIdAndUpdate(
      id,
      { 
        isActive: false, 
        deletedAt: new Date() 
      },
      { 
        runValidators: false // Skip validation to avoid enum issues during deletion
      }
    );

    console.log(`✅ Produto ${product.name} (ID: ${id}) foi excluído com sucesso`);

    res.json({
      success: true,
      message: 'Produto excluído com sucesso'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    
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
};

/**
 * Update product stock
 * Updates product stock levels with validation
 * @param {Object} req - Express request object with product ID and stock data
 * @param {Object} res - Express response object
 */
export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation = 'set', reason } = req.body;

    // Input validation
    if (quantity === undefined || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantidade deve ser um número positivo'
      });
    }

    if (!['set', 'add', 'subtract'].includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Operação deve ser: set, add ou subtract'
      });
    }

    // Find product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
    }

    // Calculate new stock based on operation
    let newStock;
    switch (operation) {
      case 'set':
        newStock = quantity;
        break;
      case 'add':
        newStock = product.currentStock + quantity;
        break;
      case 'subtract':
        newStock = product.currentStock - quantity;
        break;
    }

    // Validate new stock is not negative
    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Estoque não pode ficar negativo'
      });
    }

    // Update stock
    const oldStock = product.currentStock;
    product.currentStock = newStock;
    await product.save();

    res.json({
      success: true,
      message: 'Estoque atualizado com sucesso',
      data: {
        product,
        stockChange: {
          oldStock,
          newStock,
          operation,
          quantity,
          reason
        }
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
};

/**
 * Get products with low stock
 * Returns products that are below minimum stock level
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getLowStockProducts = async (req, res) => {
  try {
    // Find products where current stock is less than or equal to minimum stock
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$currentStock', '$minStock'] },
      isActive: true
    }).sort({ currentStock: 1 });

    res.json({
      success: true,
      data: {
        products: lowStockProducts,
        count: lowStockProducts.length
      }
    });
  } catch (error) {
    console.error('Get low stock products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get product categories
 * Returns list of all product categories
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCategories = async (req, res) => {
  try {
    // Get distinct categories from active products
    const categories = await Product.distinct('category', { isActive: true });
    
    // Get category counts
    const categoryCounts = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$currentStock' },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        categories,
        categoryCounts
      }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get product statistics
 * Returns statistics about products in the system
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProductStats = async (req, res) => {
  try {
    // Get basic counts
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const inactiveProducts = await Product.countDocuments({ isActive: false });
    
    // Get low stock count
    const lowStockCount = await Product.countDocuments({
      $expr: { $lte: ['$currentStock', '$minStock'] },
      isActive: true
    });

    // Get total inventory value
    const inventoryValue = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalValue: {
            $sum: {
              $multiply: ['$currentStock', '$costPrice']
            }
          },
          totalStock: { $sum: '$currentStock' }
        }
      }
    ]);

    // Get category distribution
    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$currentStock' },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        inactiveProducts,
        lowStockCount,
        inventoryValue: inventoryValue[0] || { totalValue: 0, totalStock: 0 },
        categoryStats
      }
    });
  } catch (error) {
    console.error('Get product stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get products without movements
 * Returns products that have never been sold (never appeared in orders)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProductsWithoutMovements = async (req, res) => {
  try {
    console.log('🔍 Buscando produtos sem movimentação...');
    
    // Import Order model dynamically to avoid circular dependency
    const Order = (await import('../models/Order.js')).default;
    
    // Get all product IDs that have been sold (appear in orders)
    const soldProductIds = await Order.distinct('items.product');
    console.log('📦 Produtos já vendidos:', soldProductIds.length);
    
    // Find products that are NOT in the sold products list
    const productsWithoutMovements = await Product.find({
      _id: { $nin: soldProductIds },
      isActive: true
    })
    .select('name description category currentStock price costPrice minStock')
    .sort({ name: 1 });
    
    console.log('✅ Produtos sem movimentação encontrados:', productsWithoutMovements.length);
    
    res.json({
      success: true,
      count: productsWithoutMovements.length,
      data: productsWithoutMovements
    });
  } catch (error) {
    console.error('❌ Erro ao buscar produtos sem movimentação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Search products
 * Advanced search functionality for products
 * @param {Object} req - Express request object with search parameters
 * @param {Object} res - Express response object
 */
export const searchProducts = async (req, res) => {
  try {
    const { query, category, minPrice, maxPrice, inStock, limit = 10 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Termo de busca é obrigatório'
      });
    }

    // Build search filter
    const filter = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ],
      isActive: true
    };

    if (category) filter.category = category;
    if (minPrice) filter.price = { $gte: parseFloat(minPrice) };
    if (maxPrice) {
      filter.price = filter.price || {};
      filter.price.$lte = parseFloat(maxPrice);
    }
    if (inStock === 'true') filter.currentStock = { $gt: 0 };

    // Execute search
    const products = await Product.find(filter)
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};