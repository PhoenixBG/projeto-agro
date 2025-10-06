import express from 'express';
import Order from '../models/Order.js';
import Client from '../models/Client.js';
import Product from '../models/Product.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/orders
// @desc    Get all orders with pagination and filters
// @access  Private (requires order management permission)
router.get('/', requirePermission('orders', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      paymentStatus = '',
      client = '',
      startDate = '',
      endDate = '',
      minTotal = '',
      maxTotal = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (client) {
      filter.client = client;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.orderDate = {};
      if (startDate) {
        filter.orderDate.$gte = new Date(startDate);
      }
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999); // End of day
        filter.orderDate.$lte = endDateObj;
      }
    }

    // Total range filter
    if (minTotal || maxTotal) {
      filter.total = {};
      if (minTotal) {
        filter.total.$gte = parseFloat(minTotal);
      }
      if (maxTotal) {
        filter.total.$lte = parseFloat(maxTotal);
      }
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('client', 'name email phone type')
        .populate('items.product', 'name type unit')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        orders,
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
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/orders/by-status/:status
// @desc    Get orders by status
// @access  Private
router.get('/by-status/:status', async (req, res) => {
  try {
    const { status } = req.params;
    const { limit = 10 } = req.query;

    const orders = await Order.findByStatus(status)
      .populate('client', 'name email phone')
      .populate('items.product', 'name type unit')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Get orders by status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/orders/by-period
// @desc    Get orders by date period
// @access  Private
router.get('/by-period', async (req, res) => {
  try {
    const { startDate, endDate, status = '' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Data inicial e final são obrigatórias'
      });
    }

    const filter = status ? { status } : {};
    const orders = await Order.findByPeriod(
      new Date(startDate),
      new Date(endDate),
      filter
    ).populate('client', 'name email phone')
     .populate('items.product', 'name type unit');

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Get orders by period error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/orders/overdue
// @desc    Get overdue orders
// @access  Private
router.get('/overdue', requirePermission('orders', 'read'), async (req, res) => {
  try {
    const orders = await Order.findOverdue()
      .populate('client', 'name email phone')
      .populate('items.product', 'name type unit')
      .sort({ deliveryDate: 1 });

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Get overdue orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private (requires order management permission)
router.get('/:id', requirePermission('orders', 'read'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('client', 'name email phone document address type')
      .populate('items.product', 'name type unit price')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido não encontrado'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get order error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de pedido inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private (requires order management permission)
router.post('/', requirePermission('orders', 'create'), async (req, res) => {
  try {
    const {
      client,
      items,
      deliveryDate,
      deliveryAddress,
      discount = 0,
      shippingCost = 0,
      paymentMethod,
      notes
    } = req.body;

    // Validation
    if (!client || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cliente e itens são obrigatórios'
      });
    }

    // Verify client exists
    const clientExists = await Client.findById(client);
    if (!clientExists) {
      return res.status(400).json({
        success: false,
        message: 'Cliente não encontrado'
      });
    }

    // Verify all products exist and calculate subtotal
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      if (!item.product || !item.quantity || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Todos os itens devem ter produto e quantidade válidos'
        });
      }

      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Produto não encontrado: ${item.product}`
        });
      }

      // Check stock availability
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Estoque insuficiente para ${product.name}. Disponível: ${product.stock}, Solicitado: ${item.quantity}`
        });
      }

      const itemTotal = item.quantity * (item.unitPrice || product.price);
      subtotal += itemTotal;

      validatedItems.push({
        product: item.product,
        quantity: item.quantity,
        unitPrice: item.unitPrice || product.price,
        total: itemTotal
      });
    }

    // Create new order
    const order = new Order({
      client,
      items: validatedItems,
      status: 'Pendente',
      orderDate: new Date(),
      deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
      deliveryAddress: {
        street: deliveryAddress?.street?.trim(),
        number: deliveryAddress?.number?.trim(),
        complement: deliveryAddress?.complement?.trim(),
        neighborhood: deliveryAddress?.neighborhood?.trim(),
        city: deliveryAddress?.city?.trim(),
        state: deliveryAddress?.state?.trim(),
        zipCode: deliveryAddress?.zipCode?.trim()
      },
      subtotal,
      discount: parseFloat(discount) || 0,
      shippingCost: parseFloat(shippingCost) || 0,
      paymentMethod: paymentMethod?.trim(),
      paymentStatus: 'Pendente',
      notes: notes?.trim(),
      createdBy: req.user.id
    });

    // Calculate total using the model method
    order.calculateTotals();

    await order.save();

    // Update product stock
    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } }
      );
    }

    // Update client order statistics
    await clientExists.updateOrderStats(order.total, order.orderDate);

    // Populate order for response
    await order.populate([
      { path: 'client', select: 'name email phone' },
      { path: 'items.product', select: 'name type unit' },
      { path: 'createdBy', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Pedido criado com sucesso',
      data: { order }
    });
  } catch (error) {
    console.error('Create order error:', error);
    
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

// @route   PUT /api/orders/:id
// @desc    Update order
// @access  Private (requires order management permission)
router.put('/:id', requirePermission('orders', 'update'), async (req, res) => {
  try {
    const {
      client,
      items,
      status,
      deliveryDate,
      deliveryAddress,
      discount,
      shippingCost,
      paymentMethod,
      paymentStatus,
      notes
    } = req.body;
    
    const orderId = req.params.id;

    // Check if order exists
    const existingOrder = await Order.findById(orderId);
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: 'Pedido não encontrado'
      });
    }

    // Check if order can be updated
    if (existingOrder.status === 'Entregue' || existingOrder.status === 'Cancelado') {
      return res.status(400).json({
        success: false,
        message: 'Pedidos entregues ou cancelados não podem ser editados'
      });
    }

    // If updating items, validate and recalculate
    let validatedItems = existingOrder.items;
    let subtotal = existingOrder.subtotal;

    if (items && Array.isArray(items)) {
      // Restore stock from existing items
      for (const item of existingOrder.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: item.quantity } }
        );
      }

      // Validate new items
      subtotal = 0;
      validatedItems = [];

      for (const item of items) {
        if (!item.product || !item.quantity || item.quantity <= 0) {
          return res.status(400).json({
            success: false,
            message: 'Todos os itens devem ter produto e quantidade válidos'
          });
        }

        const product = await Product.findById(item.product);
        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Produto não encontrado: ${item.product}`
          });
        }

        // Check stock availability
        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Estoque insuficiente para ${product.name}. Disponível: ${product.stock}, Solicitado: ${item.quantity}`
          });
        }

        const itemTotal = item.quantity * (item.unitPrice || product.price);
        subtotal += itemTotal;

        validatedItems.push({
          product: item.product,
          quantity: item.quantity,
          unitPrice: item.unitPrice || product.price,
          total: itemTotal
        });
      }

      // Update stock with new items
      for (const item of validatedItems) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: -item.quantity } }
        );
      }
    }

    // Update order
    const updateData = {
      items: validatedItems,
      subtotal,
      discount: discount !== undefined ? parseFloat(discount) : existingOrder.discount,
      shippingCost: shippingCost !== undefined ? parseFloat(shippingCost) : existingOrder.shippingCost,
      updatedBy: req.user.id
    };

    if (client) updateData.client = client;
    if (deliveryDate) updateData.deliveryDate = new Date(deliveryDate);
    if (paymentMethod) updateData.paymentMethod = paymentMethod.trim();
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (notes !== undefined) updateData.notes = notes?.trim();
    
    if (deliveryAddress) {
      updateData.deliveryAddress = {
        street: deliveryAddress.street?.trim(),
        number: deliveryAddress.number?.trim(),
        complement: deliveryAddress.complement?.trim(),
        neighborhood: deliveryAddress.neighborhood?.trim(),
        city: deliveryAddress.city?.trim(),
        state: deliveryAddress.state?.trim(),
        zipCode: deliveryAddress.zipCode?.trim()
      };
    }

    // Handle status update
    if (status && status !== existingOrder.status) {
      const canUpdateStatus = await existingOrder.canUpdateStatus(status);
      if (!canUpdateStatus) {
        return res.status(400).json({
          success: false,
          message: `Não é possível alterar status de ${existingOrder.status} para ${status}`
        });
      }
      updateData.status = status;
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      updateData,
      { new: true, runValidators: true }
    );

    // Recalculate totals
    order.calculateTotals();
    await order.save();

    // Populate order for response
    await order.populate([
      { path: 'client', select: 'name email phone' },
      { path: 'items.product', select: 'name type unit' },
      { path: 'updatedBy', select: 'name email' }
    ]);

    res.json({
      success: true,
      message: 'Pedido atualizado com sucesso',
      data: { order }
    });
  } catch (error) {
    console.error('Update order error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de pedido inválido'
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

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (requires order management permission)
router.put('/:id/status', requirePermission('orders', 'update'), async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status é obrigatório'
      });
    }

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido não encontrado'
      });
    }

    // Update status using model method
    await order.updateStatus(status, req.user.id);

    res.json({
      success: true,
      message: 'Status do pedido atualizado com sucesso',
      data: { 
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          statusHistory: order.statusHistory
        }
      }
    });
  } catch (error) {
    console.error('Update order status error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de pedido inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/orders/:id
// @desc    Cancel order
// @access  Private (requires order management permission)
router.delete('/:id', requirePermission('orders', 'delete'), async (req, res) => {
  try {
    const orderId = req.params.id;

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido não encontrado'
      });
    }

    // Check if order can be cancelled
    const canCancel = order.canCancel();
    if (!canCancel) {
      return res.status(400).json({
        success: false,
        message: 'Este pedido não pode ser cancelado'
      });
    }

    // Cancel order (restore stock)
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      );
    }

    // Update order status to cancelled
    await order.updateStatus('Cancelado', req.user.id);

    res.json({
      success: true,
      message: 'Pedido cancelado com sucesso'
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de pedido inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/orders/stats/summary
// @desc    Get orders statistics
// @access  Private (requires order management permission)
router.get('/stats/summary', requirePermission('orders', 'read'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Default to current month if no dates provided
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const stats = await Order.getStatistics(start, end);

    // Get recent orders
    const recentOrders = await Order.find({
      orderDate: { $gte: start, $lte: end }
    })
    .populate('client', 'name email')
    .populate('items.product', 'name type')
    .sort({ createdAt: -1 })
    .limit(5);

    // Get overdue orders count
    const overdueOrders = await Order.countDocuments({
      status: { $in: ['Pendente', 'Processando', 'Enviado'] },
      deliveryDate: { $lt: new Date() }
    });

    res.json({
      success: true,
      data: {
        period: {
          startDate: start,
          endDate: end
        },
        ...stats,
        overdueOrders,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get orders stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;