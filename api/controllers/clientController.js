import Client from '../models/Client.js';

/**
 * Client Controller
 * Handles all client management operations including CRUD operations
 * Manages client information, contact details, and business relationships
 * Provides functionality for client search, filtering, and statistics
 */

/**
 * Get all clients with pagination and filtering
 * Returns a list of clients with optional filtering by status, type, and search
 * @param {Object} req - Express request object with query parameters
 * @param {Object} res - Express response object
 */
export const getAllClients = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      isActive,
      clientType,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object based on query parameters
    const filter = {};
    
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (clientType) filter.clientType = clientType;
    
    // Add search functionality for name, email, and company
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination values
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const clients = await Client.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const total = await Client.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        clients,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalClients: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get client by ID
 * Returns detailed information about a specific client
 * @param {Object} req - Express request object with client ID parameter
 * @param {Object} res - Express response object
 */
export const getClientById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find client by ID
    const client = await Client.findById(id);
    
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    res.json({
      success: true,
      data: { client }
    });
  } catch (error) {
    console.error('Get client by ID error:', error);
    
    // Handle invalid ObjectId format
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de cliente inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Create new client
 * Creates a new client with validation and contact information
 * @param {Object} req - Express request object containing client data
 * @param {Object} res - Express response object
 */
export const createClient = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      clientType = 'individual',
      address,
      notes,
      isActive = true
    } = req.body;

    // Input validation
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Nome e email são obrigatórios'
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

    // Client type validation
    if (!['individual', 'company'].includes(clientType)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de cliente deve ser: individual ou company'
      });
    }

    // Check for existing client with same email
    const existingClient = await Client.findOne({ 
      email: email.toLowerCase()
    });
    
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Cliente já existe com este email'
      });
    }

    // Create new client
    const client = new Client({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim(),
      company: company?.trim(),
      clientType,
      address: {
        street: address?.street?.trim(),
        city: address?.city?.trim(),
        state: address?.state?.trim(),
        zipCode: address?.zipCode?.trim(),
        country: address?.country?.trim() || 'Brasil'
      },
      notes: notes?.trim(),
      isActive
    });

    await client.save();

    res.status(201).json({
      success: true,
      message: 'Cliente criado com sucesso',
      data: { client }
    });
  } catch (error) {
    console.error('Create client error:', error);
    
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
 * Update client
 * Updates client information with validation
 * @param {Object} req - Express request object with client ID and update data
 * @param {Object} res - Express response object
 */
export const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      company,
      clientType,
      address,
      notes,
      isActive
    } = req.body;

    // Find client to update
    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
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
      if (email.toLowerCase() !== client.email.toLowerCase()) {
        const existingClient = await Client.findOne({ 
          email: email.toLowerCase(),
          _id: { $ne: id }
        });
        
        if (existingClient) {
          return res.status(400).json({
            success: false,
            message: 'Cliente já existe com este email'
          });
        }
      }
    }

    // Client type validation
    if (clientType && !['individual', 'company'].includes(clientType)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de cliente deve ser: individual ou company'
      });
    }

    // Update client fields
    if (name) client.name = name.trim();
    if (email) client.email = email.toLowerCase().trim();
    if (phone !== undefined) client.phone = phone?.trim();
    if (company !== undefined) client.company = company?.trim();
    if (clientType) client.clientType = clientType;
    if (notes !== undefined) client.notes = notes?.trim();
    if (isActive !== undefined) client.isActive = isActive;

    // Update address if provided
    if (address) {
      if (address.street !== undefined) client.address.street = address.street?.trim();
      if (address.city !== undefined) client.address.city = address.city?.trim();
      if (address.state !== undefined) client.address.state = address.state?.trim();
      if (address.zipCode !== undefined) client.address.zipCode = address.zipCode?.trim();
      if (address.country !== undefined) client.address.country = address.country?.trim();
    }

    await client.save();

    res.json({
      success: true,
      message: 'Cliente atualizado com sucesso',
      data: { client }
    });
  } catch (error) {
    console.error('Update client error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de cliente inválido'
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
 * Delete client
 * Soft delete client by setting isActive to false
 * @param {Object} req - Express request object with client ID parameter
 * @param {Object} res - Express response object
 */
export const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;

    // Find client to delete
    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Soft delete by setting isActive to false
    client.isActive = false;
    await client.save();

    res.json({
      success: true,
      message: 'Cliente excluído com sucesso'
    });
  } catch (error) {
    console.error('Delete client error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de cliente inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get client statistics
 * Returns statistics about clients in the system
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getClientStats = async (req, res) => {
  try {
    // Get basic counts
    const totalClients = await Client.countDocuments();
    const activeClients = await Client.countDocuments({ isActive: true });
    const inactiveClients = await Client.countDocuments({ isActive: false });
    
    // Get client type distribution
    const clientTypeStats = await Client.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$clientType',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get clients by registration date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentClients = await Client.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
      isActive: true
    });

    // Get top cities
    const topCities = await Client.aggregate([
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

    res.json({
      success: true,
      data: {
        totalClients,
        activeClients,
        inactiveClients,
        recentClients,
        clientTypeStats,
        topCities
      }
    });
  } catch (error) {
    console.error('Get client stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Search clients
 * Advanced search functionality for clients
 * @param {Object} req - Express request object with search parameters
 * @param {Object} res - Express response object
 */
export const searchClients = async (req, res) => {
  try {
    const { query, clientType, city, limit = 10 } = req.query;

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
        { phone: { $regex: query, $options: 'i' } }
      ],
      isActive: true
    };

    if (clientType) filter.clientType = clientType;
    if (city) filter['address.city'] = { $regex: city, $options: 'i' };

    // Execute search
    const clients = await Client.find(filter)
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { clients }
    });
  } catch (error) {
    console.error('Search clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Toggle client status
 * Activates or deactivates a client
 * @param {Object} req - Express request object with client ID parameter
 * @param {Object} res - Express response object
 */
export const toggleClientStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Find client
    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Toggle status
    client.isActive = !client.isActive;
    await client.save();

    const statusMessage = client.isActive ? 'ativado' : 'desativado';

    res.json({
      success: true,
      message: `Cliente ${statusMessage} com sucesso`,
      data: { client }
    });
  } catch (error) {
    console.error('Toggle client status error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de cliente inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get clients by type
 * Returns clients filtered by type (individual or company)
 * @param {Object} req - Express request object with type parameter
 * @param {Object} res - Express response object
 */
export const getClientsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Validate client type
    if (!['individual', 'company'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de cliente deve ser: individual ou company'
      });
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Find clients by type
    const clients = await Client.find({ 
      clientType: type, 
      isActive: true 
    })
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Client.countDocuments({ 
      clientType: type, 
      isActive: true 
    });
    
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        clients,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalClients: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get clients by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};