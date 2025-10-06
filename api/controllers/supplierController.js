import Supplier from '../models/Supplier.js';

/**
 * Supplier Controller
 * Handles all supplier management operations including CRUD operations
 * Manages supplier information, contact details, and business relationships
 * Provides functionality for supplier search, filtering, and statistics
 */

/**
 * Get all suppliers with pagination and filtering
 * Returns a list of suppliers with optional filtering by status, category, and search
 * @param {Object} req - Express request object with query parameters
 * @param {Object} res - Express response object
 */
export const getAllSuppliers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      isActive,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object based on query parameters
    const filter = {};
    
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (category) filter.category = category;
    
    // Add search functionality for name, email, and company
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination values
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const suppliers = await Supplier.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const total = await Supplier.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        suppliers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalSuppliers: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get supplier by ID
 * Returns detailed information about a specific supplier
 * @param {Object} req - Express request object with supplier ID parameter
 * @param {Object} res - Express response object
 */
export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find supplier by ID
    const supplier = await Supplier.findById(id);
    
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
    console.error('Get supplier by ID error:', error);
    
    // Handle invalid ObjectId format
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
};

/**
 * Create new supplier
 * Creates a new supplier with validation and contact information
 * @param {Object} req - Express request object containing supplier data
 * @param {Object} res - Express response object
 */
export const createSupplier = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      category,
      address,
      paymentTerms,
      notes,
      isActive = true
    } = req.body;

    // Input validation
    if (!name || !email || !category) {
      return res.status(400).json({
        success: false,
        message: 'Nome, email e categoria são obrigatórios'
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Formato de email inválido'
      });
    }

    // Check for existing supplier with same email
    const existingSupplier = await Supplier.findOne({ 
      email: email.toLowerCase()
    });
    
    if (existingSupplier) {
      return res.status(400).json({
        success: false,
        message: 'Fornecedor já existe com este email'
      });
    }

    // Create new supplier
    const supplier = new Supplier({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim(),
      company: company?.trim(),
      category: category.trim(),
      address: {
        street: address?.street?.trim(),
        city: address?.city?.trim(),
        state: address?.state?.trim(),
        zipCode: address?.zipCode?.trim(),
        country: address?.country?.trim() || 'Brasil'
      },
      paymentTerms: {
        days: paymentTerms?.days || 30,
        type: paymentTerms?.type || 'net',
        discount: paymentTerms?.discount || 0
      },
      notes: notes?.trim(),
      isActive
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
};

/**
 * Update supplier
 * Updates supplier information with validation
 * @param {Object} req - Express request object with supplier ID and update data
 * @param {Object} res - Express response object
 */
export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      company,
      category,
      address,
      paymentTerms,
      notes,
      isActive
    } = req.body;

    // Find supplier to update
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Email validation if being changed
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Formato de email inválido'
        });
      }

      // Check if email is being changed and if it's already in use
      if (email.toLowerCase() !== supplier.email.toLowerCase()) {
        const existingSupplier = await Supplier.findOne({ 
          email: email.toLowerCase(),
          _id: { $ne: id }
        });
        
        if (existingSupplier) {
          return res.status(400).json({
            success: false,
            message: 'Fornecedor já existe com este email'
          });
        }
      }
    }

    // Update supplier fields
    if (name) supplier.name = name.trim();
    if (email) supplier.email = email.toLowerCase().trim();
    if (phone !== undefined) supplier.phone = phone?.trim();
    if (company !== undefined) supplier.company = company?.trim();
    if (category) supplier.category = category.trim();
    if (notes !== undefined) supplier.notes = notes?.trim();
    if (isActive !== undefined) supplier.isActive = isActive;

    // Update address if provided
    if (address) {
      if (address.street !== undefined) supplier.address.street = address.street?.trim();
      if (address.city !== undefined) supplier.address.city = address.city?.trim();
      if (address.state !== undefined) supplier.address.state = address.state?.trim();
      if (address.zipCode !== undefined) supplier.address.zipCode = address.zipCode?.trim();
      if (address.country !== undefined) supplier.address.country = address.country?.trim();
    }

    // Update payment terms if provided
    if (paymentTerms) {
      if (paymentTerms.days !== undefined) supplier.paymentTerms.days = paymentTerms.days;
      if (paymentTerms.type !== undefined) supplier.paymentTerms.type = paymentTerms.type;
      if (paymentTerms.discount !== undefined) supplier.paymentTerms.discount = paymentTerms.discount;
    }

    await supplier.save();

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
};

/**
 * Delete supplier
 * Soft delete supplier by setting isActive to false
 * @param {Object} req - Express request object with supplier ID parameter
 * @param {Object} res - Express response object
 */
export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    // Find supplier to delete
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Soft delete by setting isActive to false
    supplier.isActive = false;
    await supplier.save();

    res.json({
      success: true,
      message: 'Fornecedor excluído com sucesso'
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
};

/**
 * Get supplier statistics
 * Returns statistics about suppliers in the system
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getSupplierStats = async (req, res) => {
  try {
    // Get basic counts
    const totalSuppliers = await Supplier.countDocuments();
    const activeSuppliers = await Supplier.countDocuments({ isActive: true });
    const inactiveSuppliers = await Supplier.countDocuments({ isActive: false });
    
    // Get category distribution
    const categoryStats = await Supplier.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPaymentDays: { $avg: '$paymentTerms.days' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get suppliers by registration date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSuppliers = await Supplier.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
      isActive: true
    });

    // Get top cities
    const topCities = await Supplier.aggregate([
      { $match: { isActive: true, 'address.city': { $exists: true, $ne: '' } } },
      {
        $group: {
          _id: '$address.city',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get payment terms distribution
    const paymentTermsStats = await Supplier.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$paymentTerms.days',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalSuppliers,
        activeSuppliers,
        inactiveSuppliers,
        recentSuppliers,
        categoryStats,
        topCities,
        paymentTermsStats
      }
    });
  } catch (error) {
    console.error('Get supplier stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Search suppliers
 * Advanced search functionality for suppliers
 * @param {Object} req - Express request object with search parameters
 * @param {Object} res - Express response object
 */
export const searchSuppliers = async (req, res) => {
  try {
    const { query, category, city, limit = 10 } = req.query;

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
        { email: { $regex: query, $options: 'i' } },
        { company: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ],
      isActive: true
    };

    if (category) filter.category = { $regex: category, $options: 'i' };
    if (city) filter['address.city'] = { $regex: city, $options: 'i' };

    // Execute search
    const suppliers = await Supplier.find(filter)
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    console.error('Search suppliers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Toggle supplier status
 * Activates or deactivates a supplier
 * @param {Object} req - Express request object with supplier ID parameter
 * @param {Object} res - Express response object
 */
export const toggleSupplierStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Find supplier
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Fornecedor não encontrado'
      });
    }

    // Toggle status
    supplier.isActive = !supplier.isActive;
    await supplier.save();

    const statusMessage = supplier.isActive ? 'ativado' : 'desativado';

    res.json({
      success: true,
      message: `Fornecedor ${statusMessage} com sucesso`,
      data: { supplier }
    });
  } catch (error) {
    console.error('Toggle supplier status error:', error);
    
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
};

/**
 * Get suppliers by category
 * Returns suppliers filtered by category
 * @param {Object} req - Express request object with category parameter
 * @param {Object} res - Express response object
 */
export const getSuppliersByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Categoria é obrigatória'
      });
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Find suppliers by category
    const suppliers = await Supplier.find({ 
      category: { $regex: category, $options: 'i' }, 
      isActive: true 
    })
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Supplier.countDocuments({ 
      category: { $regex: category, $options: 'i' }, 
      isActive: true 
    });
    
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        suppliers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalSuppliers: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get suppliers by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get supplier categories
 * Returns list of all supplier categories
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getSupplierCategories = async (req, res) => {
  try {
    // Get distinct categories from active suppliers
    const categories = await Supplier.distinct('category', { isActive: true });
    
    // Get category counts
    const categoryCounts = await Supplier.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPaymentDays: { $avg: '$paymentTerms.days' }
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
    console.error('Get supplier categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};