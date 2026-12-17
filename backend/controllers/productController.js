import Product from '../models/Product.js';
import { GoogleGenAI } from '@google/genai';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Seller/Admin
export const createProduct = async (req, res) => {
  try {
    const product = new Product({
      name: 'Sample name',
      price: 0,
      user: req.user._id,
      image: '/images/sample.jpg',
      brand: 'Sample brand',
      category: 'Sample category',
      countInStock: 0,
      numReviews: 0,
      description: 'Sample description',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Seller/Admin
export const updateProduct = async (req, res) => {
  const { name, price, description, image, brand, category, countInStock, seoTags, metaDescription } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Allow only the owner (seller) or admin to update
      if (product.user.toString() === req.user._id.toString() || req.user.role === 'admin') {
        product.name = name || product.name;
        product.price = price || product.price;
        product.description = description || product.description;
        product.image = image || product.image;
        product.brand = brand || product.brand;
        product.category = category || product.category;
        product.countInStock = countInStock !== undefined ? countInStock : product.countInStock;
        product.seoTags = seoTags !== undefined ? seoTags : product.seoTags;
        product.metaDescription = metaDescription !== undefined ? metaDescription : product.metaDescription;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
      } else {
        res.status(401).json({ message: 'Not authorized to update this product' });
      }
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Seller/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      if (product.user.toString() === req.user._id.toString() || req.user.role === 'admin') {
        await Product.deleteOne({ _id: product._id });
        res.json({ message: 'Product removed' });
      } else {
        res.status(401).json({ message: 'Not authorized to delete this product' });
      }
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get products by seller
// @route   GET /api/products/myproducts
// @access  Private/Seller
export const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get a product by ID or Slug
// @route   GET /api/products/:idOrSlug
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const isObjectId = req.params.id.match(/^[0-9a-fA-F]{24}$/);
    let product;

    if (isObjectId) {
      product = await Product.findById(req.params.id).populate('user', 'name');
    } else {
      product = await Product.findOne({ slug: req.params.id }).populate('user', 'name');
    }

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
export const createProductReview = async (req, res) => {
  const { rating, comment, name } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'Product already reviewed' });
      }

      const review = {
        name: name || req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a review
// @route   PUT /api/products/:id/reviews
// @access  Private
export const updateProductReview = async (req, res) => {
  const { rating, comment } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const reviewIndex = product.reviews.findIndex(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (reviewIndex !== -1) {
        product.reviews[reviewIndex].rating = Number(rating);
        product.reviews[reviewIndex].comment = comment;

        product.rating =
          product.reviews.reduce((acc, item) => item.rating + acc, 0) /
          product.reviews.length;

        await product.save();
        res.json({ message: 'Review updated successfully' });
      } else {
        res.status(404).json({ message: 'Review not found' });
      }
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a review
// @route   DELETE /api/products/:id/reviews
// @access  Private
export const deleteProductReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const reviewIndex = product.reviews.findIndex(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (reviewIndex !== -1) {
        product.reviews.splice(reviewIndex, 1);
        product.numReviews = product.reviews.length;
        
        if (product.reviews.length > 0) {
          product.rating =
            product.reviews.reduce((acc, item) => item.rating + acc, 0) /
            product.reviews.length;
        } else {
          product.rating = 0;
        }

        await product.save();
        res.json({ message: 'Review deleted successfully' });
      } else {
        res.status(404).json({ message: 'Review not found' });
      }
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get top 5 products matching a keyword for autocomplete
// @route   GET /api/products/autocomplete
// @access  Public
export const getAutocompleteSuggestions = async (req, res) => {
  try {
    const keyword = req.query.q
      ? {
          name: {
            $regex: req.query.q,
            $options: 'i',
          },
        }
      : {};

    // Only return required fields to keep the payload small
    const products = await Product.find({ ...keyword })
      .select('_id name slug image price')
      .limit(5);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Generate Meta Tags for products missing them
// @route   POST /api/products/generate-meta-tags
// @access  Private/Admin
export const generateMetaTags = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: 'Gemini API key is not configured.' });
    }

    const products = await Product.find({
      $or: [
        { metaDescription: { $exists: false } },
        { metaDescription: '' },
        { seoTags: { $exists: false } },
        { seoTags: { $size: 0 } }
      ]
    });

    if (products.length === 0) {
      return res.json({ message: 'No products require meta tags generation.', updatedCount: 0 });
    }

    const aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    let updatedCount = 0;

    for (const product of products) {
      const prompt = `
        You are an SEO expert. Generate an SEO meta description (max 150 chars) and 5 SEO tags for the following product.
        Product Name: ${product.name}
        Category: ${product.category}
        Description: ${product.description}

        Return exactly a JSON object in this format, with no markdown formatting:
        {
          "metaDescription": "string",
          "seoTags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
        }
      `;

      try {
        const response = await aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        let jsonStr = response.text.trim();
        if (jsonStr.startsWith('```json')) {
          jsonStr = jsonStr.substring(7);
        }
        if (jsonStr.startsWith('```')) {
          jsonStr = jsonStr.substring(3);
        }
        if (jsonStr.endsWith('```')) {
          jsonStr = jsonStr.substring(0, jsonStr.length - 3);
        }

        const generated = JSON.parse(jsonStr.trim());
        
        product.metaDescription = generated.metaDescription || product.metaDescription;
        product.seoTags = generated.seoTags && generated.seoTags.length > 0 ? generated.seoTags : product.seoTags;
        
        await product.save();
        updatedCount++;
      } catch (err) {
        console.error(`Failed to generate tags for product ${product._id}:`, err);
      }
    }

    res.json({ message: `Successfully generated tags for ${updatedCount} products.`, updatedCount });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Restock Low and Out of Stock Products automatically
// @route   POST /api/products/restock
// @access  Private/Admin
export const restockInventory = async (req, res) => {
  try {
    const products = await Product.find({ countInStock: { $lte: 5 } });
    
    if (products.length === 0) {
      return res.json({ message: 'All products already have sufficient stock.', updatedCount: 0 });
    }

    let updatedCount = 0;
    for (const product of products) {
      product.countInStock = 50; // Auto restock to 50
      await product.save();
      updatedCount++;
    }

    res.json({ message: `Successfully restocked ${updatedCount} critical inventory items!`, updatedCount });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Optimize Images by converting to .webp format physically using sharp
// @route   POST /api/products/optimize-images
// @access  Private/Admin
export const optimizeImages = async (req, res) => {
  try {
    const products = await Product.find({});
    let updatedCount = 0;
    const sharp = (await import('sharp')).default;
    const fs = await import('fs');
    const path = await import('path');
    const __dirname = path.resolve();

    for (const product of products) {
      if (product.image && !product.image.endsWith('.webp')) {
        try {
          const imagePath = path.join(__dirname, product.image);
          if (fs.existsSync(imagePath)) {
            const parsedPath = path.parse(imagePath);
            const webpFilename = `${parsedPath.name}.webp`;
            const webpPath = path.join(parsedPath.dir, webpFilename);
            
            // Physically convert using sharp
            await sharp(imagePath)
              .webp({ quality: 80 })
              .toFile(webpPath);
              
            // Update DB reference
            product.image = `/uploads/${webpFilename}`;
            await product.save();
            updatedCount++;
            
            // Optional: remove original file
            // fs.unlinkSync(imagePath);
          }
        } catch (err) {
          console.error(`Failed to optimize image for product ${product._id}:`, err);
        }
      }
    }

    res.json({ message: `Successfully optimized ${updatedCount} product images to WebP format.`, updatedCount });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

