/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import connectDB from './config/database.js'
import seedDatabase from './utils/seedData.js'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import productRoutes from './routes/products.js'
import clientRoutes from './routes/clients.js'
import supplierRoutes from './routes/suppliers.js'
import orderRoutes from './routes/orders.js'
import productionRoutes from './routes/production.js'
import permissionRoutes from './routes/permissions.js'
import chemicalProductRoutes from './routes/chemicalProducts.js'
import agronomicRecipeRoutes from './routes/agronomicRecipes.js'
import applicationRoutes from './routes/applications.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

// Connect to database and initialize data
connectDB().then(async () => {
  // Initialize default data based on environment configuration
  const shouldSeed = process.env.AUTO_SEED === 'true' && process.env.NODE_ENV !== 'production';
  const preserveData = process.env.PRESERVE_DATA === 'true';
  
  if (shouldSeed && !preserveData) {
    try {
      await seedDatabase();
      console.log('Database initialization completed');
    } catch (error) {
      console.error('Database initialization failed:', error);
    }
  } else if (preserveData) {
    console.log('Data preservation enabled - skipping automatic seeding');
    console.log('Use "npm run seed" to manually initialize data if needed');
  }
}).catch(error => {
  console.error('Database connection failed:', error);
  process.exit(1);
});

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/suppliers', supplierRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/production', productionRoutes)
app.use('/api/permissions', permissionRoutes)
// Rotas para o sistema de aplicações de defensivos e fertilizantes
app.use('/api/chemical-products', chemicalProductRoutes)
app.use('/api/agronomic-recipes', agronomicRecipeRoutes)
app.use('/api/applications', applicationRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
