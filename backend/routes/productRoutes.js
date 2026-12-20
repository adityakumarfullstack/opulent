import express from 'express';
import Product from '../models/Product.js';
import protect, { admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route Post /api/products
// @desc Create a new product
// @access Private/Admin
router.post('/', protect, admin, async (req, res) => {
    try {
        const { name, description, price, discountPrice, countInStock, sku, category, brand, size, color, collections, material, gender, images, isFeatured, isPublished, tags, dimentions, weight } = req.body;
        
        const product = new Product({ name, description, price, discountPrice, countInStock, sku, category, brand, size, color, collections, material, gender, images, isFeatured, isPublished, tags, dimentions, weight, user: req.user._id }); // user: req.user._id Refer to the admin user who created the product
        
        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route PUT /API/PRODUCTS/:ID
// @desc Update a product
// @access Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const { name, description, price, discountPrice, countInStock, sku, category, brand, size, color, collections, material, gender, images, isFeatured, isPublished, tags, dimentions, weight } = req.body;

        // Find the product by ID
        const product = await Product.findById(req.params.id);

        if (product) {
            // Update the product fields
            product.name = name || product.name;
            product.description = description || product.description;
            product.price = price || product.price;
            product.discountPrice = discountPrice || product.discountPrice;
            product.countInStock = countInStock || product.countInStock;
            product.sku = sku || product.sku;
            product.category = category || product.category;
            product.brand = brand || product.brand;
            product.size = size || product.size;
            product.color = color || product.color;
            product.collections = collections || product.collections;
            product.material = material || product.material;
            product.gender = gender || product.gender;
            product.images = images || product.images;
            product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured; // isFeatured is a boolean field, so we need to check if it's undefined
            product.isPublished = isPublished !== undefined ? isPublished : product.isPublished;
            product.tags = tags || product.tags;
            product.dimentions = dimentions || product.dimentions;
            product.weight = weight || product.weight;
            
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route DELETE /api/products/:id
// @desc Delete a product by ID
// @access Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

//@route GET /api/products
// @desc Get all products with optional filtering
// @access Public
router.get('/', async (req, res) => {
    try {
        const { collection, category, brand, size, color, material, gender, minPrice, maxPrice, search, limit, sortBy } = req.query;

        const query = {};

        // Filter logic
        if (collection && collection.toLowerCase() !== 'all') {
            query.collections = collection;
        }

        if (category && category.toLowerCase() !== 'all') {
            query.category = category;
        }

        if (material) {
            query.material = {$in: material.split(',')};
        }

        if (brand) {
            query.brand = {$in: brand.split(',')};
        }

        if (size) {
            query.size = {$in: size.split(',')};
        }

        if (color) {
            query.color = {$in: [color]};
        }

        if (gender) {
            query.gender = gender;
        }

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) {
                query.price.$gte = Number(minPrice);
            }
            if (maxPrice) {
                query.price.$lte = Number(maxPrice);
            }
        }

        if (search) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );

            query.$or = [
                { name: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { material: searchRegex },
                { colors: searchRegex },
                { sizes: searchRegex },
                { brand: searchRegex },
                { collections: searchRegex },
                { tags: searchRegex },
                { gender: searchRegex },
            ];
        }

        // Sorting logic
        let sort = {};
        if (sortBy) {
            switch (sortBy) {
                case 'priceAsc':
                    sort = { price: 1 };
                    break;
                case 'priceDesc':
                    sort = { price: -1 };
                    break;
                case 'popularity':
                    sort = { rating: -1 };
                    break;
                default:
                    break;
            }
        }

        const products = await Product.find(query).sort(sort).limit(limit || 10);
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route GET /api/products/best-seller
// @desc Retrieve the best-selling products by rating
// @access Public
router.get('/best-seller', async (req, res) => {
    try {
        const bestSellers = await Product.find().sort({ rating: -1 }).limit(4);
        if (bestSellers) {
            res.json(bestSellers);
        } else {
            res.status(404).json({ message: 'No best sellers found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route /api/products/new-arrivals
// @desc Retrieve the most recently added products (8 most recent)
// @access Public
router.get('/new-arrivals', async (req, res) => {
    try {
        const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
        if (newArrivals) {
            res.json(newArrivals);
        } else {
            res.status(404).json({ message: 'No new arrivals found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route GET /api/products/:id
// @desc Get a product by ID
// @access Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route GET /api/products/similar/:id
// @desc Retrieve similar products based on the current product's gender and category
// @access Public
router.get('/similar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // const product = await Product.findById(req.params.id);
        const product = await Product.findById(id);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
        }
        const similarProducts = await Product.find({
            _id: { $ne: id },
            gender: product.gender,
            category: product.category,
        }).limit(4);
        res.json(similarProducts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;