import express from 'express';
import Supplier from '../models/Supplier.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/suppliers
// @desc    Get all suppliers with pagination and filters
// @access  Private (requires supplier management permission)
router.get('/', requirePermission('suppliers', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = '',
      status = '',
      minRating = '',
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { document: { $regex: search, $options: 'i' } },
        { 'contact.name': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (status) {
      filter.status = status;
    }

    if (minRating) {
      filter.rating = { $gte: parseFloat(minRating) };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [suppliers, total] = await Promise.all([
      Supplier.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Supplier.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        suppliers,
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
    console.error('Get suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/active
// @desc    Get all active suppliers (for dropdowns/selects)
// @access  Private
router.get('/active', async (req, res) => {
  try {
    const suppliers = await Supplier.findActive()
      .select('name email phone category')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Get active suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/by-category/:category
// @desc    Get suppliers by category
// @access  Private
router.get('/by-category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const suppliers = await Supplier.findByCategory(category)
      .select('name email phone rating')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Get suppliers by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/top-suppliers
// @desc    Get top suppliers by total purchases
// @access  Private
router.get('/top-suppliers', requirePermission('suppliers', 'read'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const suppliers = await Supplier.findTopSuppliers(parseInt(limit));

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Get top suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/by-rating/:minRating
// @desc    Get suppliers by minimum rating
// @access  Private
router.get('/by-rating/:minRating', async (req, res) => {
  try {
    const { minRating } = req.params;
    const suppliers = await Supplier.findByRating(parseFloat(minRating))
      .select('name email phone category rating')
      .sort({ rating: -1, name: 1 });

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Get suppliers by rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/recent
// @desc    Get recent suppliers
// @access  Private
router.get('/recent', requirePermission('suppliers', 'read'), async (req, res) => {
  try {
    const { days = 30, limit = 10 } = req.query;
    const suppliers = await Supplier.findRecentSuppliers(parseInt(days), parseInt(limit));

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Get recent suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/:id
// @desc    Get supplier by ID
// @access  Private (requires supplier management permission)
router.get('/:id', requirePermission('suppliers', 'read'), async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    res.json({
      success: true,
      data: { supplier }
    });
  } catch (error) {
    console.error('Get supplier error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de fornecedor inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/suppliers
// @desc    Create new supplier
// @access  Private (requires supplier management permission)
router.post('/', requirePermission('suppliers', 'create'), async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      document,
      address,
      contact,
      category,
      paymentTerms,
      status = 'Ativo',
      notes,
      rating = 0
    } = req.body;

    // Validation
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Nome e categoria são obrigatórios'
      });
    }

    // Check if supplier already exists by email or document
    const existingSupplier = await Supplier.findOne({
      $or: [
        email ? { email: email.toLowerCase() } : null,
        document ? { document } : null
      ].filter(Boolean)
    });
    
    if (existingSupplier) {
      const field = existingSupplier.email === email?.toLowerCase() ? 'email' : 'documento';
      return res.status(400).json({
        success: false,
        message: `Fornecedor já existe com este ${field}`
      });
    }

    // Create new supplier
    const supplier = new Supplier({
      name: name.trim(),
      email: email?.toLowerCase().trim(),
      phone: phone?.trim(),
      document: document?.trim(),
      address: {
        street: address?.street?.trim(),
        number: address?.number?.trim(),
        complement: address?.complement?.trim(),
        neighborhood: address?.neighborhood?.trim(),
        city: address?.city?.trim(),
        state: address?.state?.trim(),
        zipCode: address?.zipCode?.trim()
      },
      contact: {
        name: contact?.name?.trim(),
        email: contact?.email?.toLowerCase().trim(),
        phone: contact?.phone?.trim(),
        position: contact?.position?.trim()
      },
      category,
      paymentTerms: paymentTerms?.trim(),
      status,
      notes: notes?.trim(),
      rating: parseFloat(rating) || 0
    });

    await supplier.save();

    res.status(201).json({
      success: true,
      message: 'Fornecedor criado com sucesso',
      data: { supplier }
    });
  } catch (error) {
    console.error('Create supplier error:', error);
    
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

// @route   PUT /api/suppliers/:id
// @desc    Update supplier
// @access  Private (requires supplier management permission)
router.put('/:id', requirePermission('suppliers', 'update'), async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      document,
      address,
      contact,
      category,
      paymentTerms,
      status,
      notes,
      rating
    } = req.body;
    
    const supplierId = req.params.id;

    // Validation
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Nome e categoria são obrigatórios'
      });
    }

    // Check if supplier exists
    const existingSupplier = await Supplier.findById(supplierId);
    if (!existingSupplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Check if email or document is already taken by another supplier
    const duplicateSupplier = await Supplier.findOne({
      $or: [
        email ? { email: email.toLowerCase() } : null,
        document ? { document } : null
      ].filter(Boolean),
      _id: { $ne: supplierId }
    });
    
    if (duplicateSupplier) {
      const field = duplicateSupplier.email === email?.toLowerCase() ? 'email' : 'documento';
      return res.status(400).json({
        success: false,
        message: `Já existe outro fornecedor com este ${field}`
      });
    }

    // Update supplier
    const updateData = {
      name: name.trim(),
      email: email?.toLowerCase().trim(),
      phone: phone?.trim(),
      document: document?.trim(),
      address: {
        street: address?.street?.trim(),
        number: address?.number?.trim(),
        complement: address?.complement?.trim(),
        neighborhood: address?.neighborhood?.trim(),
        city: address?.city?.trim(),
        state: address?.state?.trim(),
        zipCode: address?.zipCode?.trim()
      },
      contact: {
        name: contact?.name?.trim(),
        email: contact?.email?.toLowerCase().trim(),
        phone: contact?.phone?.trim(),
        position: contact?.position?.trim()
      },
      category,
      paymentTerms: paymentTerms?.trim(),
      status,
      notes: notes?.trim()
    };

    if (rating !== undefined) {
      updateData.rating = parseFloat(rating) || 0;
    }

    const supplier = await Supplier.findByIdAndUpdate(
      supplierId,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Fornecedor atualizado com sucesso',
      data: { supplier }
    });
  } catch (error) {
    console.error('Update supplier error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de fornecedor inválido'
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

// @route   PUT /api/suppliers/:id/purchase-stats
// @desc    Update supplier purchase statistics
// @access  Private (internal use)
router.put('/:id/purchase-stats', async (req, res) => {
  try {
    const { purchaseValue, purchaseDate } = req.body;
    const supplierId = req.params.id;

    // Find supplier
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Update purchase statistics
    await supplier.updatePurchaseStats(parseFloat(purchaseValue), new Date(purchaseDate));

    res.json({
      success: true,
      message: 'Estatísticas do fornecedor atualizadas com sucesso'
    });
  } catch (error) {
    console.error('Update supplier purchase stats error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de fornecedor inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/suppliers/:id/rating
// @desc    Update supplier rating
// @access  Private (requires supplier management permission)
router.put('/:id/rating', requirePermission('suppliers', 'update'), async (req, res) => {
  try {
    const { rating } = req.body;
    const supplierId = req.params.id;

    // Validation
    if (rating === undefined || rating < 0 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Avaliação deve ser um número entre 0 e 5'
      });
    }

    // Find supplier
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Update rating
    await supplier.updateRating(parseFloat(rating));

    res.json({
      success: true,
      message: 'Avaliação do fornecedor atualizada com sucesso',
      data: { 
        supplier: {
          _id: supplier._id,
          name: supplier.name,
          rating: supplier.rating
        }
      }
    });
  } catch (error) {
    console.error('Update supplier rating error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de fornecedor inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/suppliers/:id
// @desc    Delete supplier (soft delete - deactivate)
// @access  Private (requires supplier management permission)
router.delete('/:id', requirePermission('suppliers', 'delete'), async (req, res) => {
  try {
    const supplierId = req.params.id;

    // Find supplier
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Soft delete - deactivate supplier
    supplier.status = 'Inativo';
    await supplier.save();

    res.json({
      success: true,
      message: 'Fornecedor desativado com sucesso'
    });
  } catch (error) {
    console.error('Delete supplier error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de fornecedor inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/suppliers/stats/summary
// @desc    Get suppliers statistics
// @access  Private (requires supplier management permission)
router.get('/stats/summary', requirePermission('suppliers', 'read'), async (req, res) => {
  try {
    const [totalSuppliers, activeSuppliers, suppliersByCategory, suppliersByStatus] = await Promise.all([
      Supplier.countDocuments(),
      Supplier.countDocuments({ status: 'Ativo' }),
      Supplier.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalPurchases: { $sum: '$totalPurchases' },
            avgRating: { $avg: '$rating' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]),
      Supplier.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    // Get recent suppliers (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSuppliers = await Supplier.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Calculate total purchases from all suppliers
    const totalPurchases = await Supplier.aggregate([
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: '$totalPurchases' }
        }
      }
    ]);

    // Calculate average rating
    const avgRating = await Supplier.aggregate([
      {
        $match: { rating: { $gt: 0 } }
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalSuppliers,
        activeSuppliers,
        recentSuppliers,
        totalPurchases: totalPurchases[0]?.totalPurchases || 0,
        avgRating: avgRating[0]?.avgRating || 0,
        suppliersByCategory: suppliersByCategory.reduce((acc, item) => {
          acc[item._id] = {
            count: item.count,
            totalPurchases: item.totalPurchases,
            avgRating: item.avgRating
          };
          return acc;
        }, {}),
        suppliersByStatus: suppliersByStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get suppliers stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;