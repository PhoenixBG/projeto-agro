import express from 'express';
import Client from '../models/Client.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/clients
// @desc    Get all clients with pagination and filters
// @access  Private (requires client management permission)
router.get('/', requirePermission('clients', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      type = '',
      isActive = '',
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
        { document: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type) {
      filter.type = type;
    }
    
    if (isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [clients, total] = await Promise.all([
      Client.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Client.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        clients,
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
    console.error('Get clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/clients/active
// @desc    Get all active clients (for dropdowns/selects)
// @access  Private
router.get('/active', async (req, res) => {
  try {
    const clients = await Client.findActive()
      .select('name email phone type')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { clients }
    });
  } catch (error) {
    console.error('Get active clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/clients/by-type/:type
// @desc    Get clients by type
// @access  Private
router.get('/by-type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const clients = await Client.findByType(type)
      .select('name email phone')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { clients }
    });
  } catch (error) {
    console.error('Get clients by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/clients/top-clients
// @desc    Get top clients by total spent
// @access  Private
router.get('/top-clients', requirePermission('clients', 'read'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const clients = await Client.findTopClients(parseInt(limit));

    res.json({
      success: true,
      data: { clients }
    });
  } catch (error) {
    console.error('Get top clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/clients/recent
// @desc    Get recent clients
// @access  Private
router.get('/recent', requirePermission('clients', 'read'), async (req, res) => {
  try {
    const { days = 30, limit = 10 } = req.query;
    const clients = await Client.findRecentClients(parseInt(days), parseInt(limit));

    res.json({
      success: true,
      data: { clients }
    });
  } catch (error) {
    console.error('Get recent clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/clients/:id
// @desc    Get client by ID
// @access  Private (requires client management permission)
router.get('/:id', requirePermission('clients', 'read'), async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    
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
    console.error('Get client error:', error);
    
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
});

// @route   POST /api/clients
// @desc    Create new client
// @access  Private (requires client management permission)
router.post('/', requirePermission('clients', 'create'), async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      document,
      address,
      type = 'Pessoa Física',
      isActive = true,
      notes
    } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Nome é obrigatório'
      });
    }

    // Check if client already exists by email or document
    const existingClient = await Client.findOne({
      $or: [
        email ? { email: email.toLowerCase() } : null,
        document ? { document } : null
      ].filter(Boolean)
    });
    
    if (existingClient) {
      const field = existingClient.email === email?.toLowerCase() ? 'email' : 'documento';
      return res.status(400).json({
        success: false,
        message: `Cliente já existe com este ${field}`
      });
    }

    // Create new client
    const client = new Client({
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
      type,
      isActive,
      notes: notes?.trim()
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
});

// @route   PUT /api/clients/:id
// @desc    Update client
// @access  Private (requires client management permission)
router.put('/:id', requirePermission('clients', 'update'), async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      document,
      address,
      type,
      isActive,
      notes
    } = req.body;
    
    const clientId = req.params.id;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Nome é obrigatório'
      });
    }

    // Check if client exists
    const existingClient = await Client.findById(clientId);
    if (!existingClient) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Check if email or document is already taken by another client
    const duplicateClient = await Client.findOne({
      $or: [
        email ? { email: email.toLowerCase() } : null,
        document ? { document } : null
      ].filter(Boolean),
      _id: { $ne: clientId }
    });
    
    if (duplicateClient) {
      const field = duplicateClient.email === email?.toLowerCase() ? 'email' : 'documento';
      return res.status(400).json({
        success: false,
        message: `Já existe outro cliente com este ${field}`
      });
    }

    // Update client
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
      type,
      isActive,
      notes: notes?.trim()
    };

    const client = await Client.findByIdAndUpdate(
      clientId,
      updateData,
      { new: true, runValidators: true }
    );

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
});

// @route   PUT /api/clients/:id/order-stats
// @desc    Update client order statistics
// @access  Private (internal use)
router.put('/:id/order-stats', async (req, res) => {
  try {
    const { orderValue, orderDate } = req.body;
    const clientId = req.params.id;

    // Find client
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Update order statistics
    await client.updateOrderStats(parseFloat(orderValue), new Date(orderDate));

    res.json({
      success: true,
      message: 'Estatísticas do cliente atualizadas com sucesso'
    });
  } catch (error) {
    console.error('Update client order stats error:', error);
    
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
});

// @route   DELETE /api/clients/:id
// @desc    Delete client (soft delete - deactivate)
// @access  Private (requires client management permission)
router.delete('/:id', requirePermission('clients', 'delete'), async (req, res) => {
  try {
    const clientId = req.params.id;

    // Find client
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Soft delete - deactivate client
    client.isActive = false;
    await client.save();

    res.json({
      success: true,
      message: 'Cliente desativado com sucesso'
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
});

// @route   GET /api/clients/stats/summary
// @desc    Get clients statistics
// @access  Private (requires client management permission)
router.get('/stats/summary', requirePermission('clients', 'read'), async (req, res) => {
  try {
    const [totalClients, activeClients, clientsByType] = await Promise.all([
      Client.countDocuments(),
      Client.countDocuments({ isActive: true }),
      Client.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            totalSpent: { $sum: '$totalSpent' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    // Get recent clients (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentClients = await Client.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Calculate total revenue from all clients
    const totalRevenue = await Client.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalSpent' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalClients,
        activeClients,
        recentClients,
        totalRevenue: totalRevenue[0]?.totalRevenue || 0,
        clientsByType: clientsByType.reduce((acc, item) => {
          acc[item._id] = {
            count: item.count,
            totalSpent: item.totalSpent
          };
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get clients stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;