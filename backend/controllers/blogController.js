import Blog from '../models/Blog.js';

// @desc    Fetch all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({});
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch blogs' });
  }
};

// @desc    Fetch a single blog by slug or ID
// @route   GET /api/blogs/:idOrSlug
// @access  Public
const getBlogByIdOrSlug = async (req, res) => {
  try {
    const isObjectId = req.params.idOrSlug.match(/^[0-9a-fA-F]{24}$/);
    let blog;
    
    if (isObjectId) {
      blog = await Blog.findById(req.params.idOrSlug);
    } else {
      blog = await Blog.findOne({ slug: req.params.idOrSlug });
    }

    if (blog) {
      res.json(blog);
    } else {
      res.status(404).json({ message: 'Blog not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch blog' });
  }
};

// @desc    Seed initial blogs
// @route   POST /api/blogs/seed
// @access  Public (for dev)
const seedBlogs = async (req, res) => {
  try {
    const blogs = [
      {
        title: "5 Tips for Choosing Handmade Gifts",
        content: "Choosing the perfect handmade gift involves understanding the recipient's personal style, looking for quality craftsmanship, picking the right materials, considering the story behind the product, and matching the gift to the occasion. A personalized gift shows you care and supports artisans.",
        tags: ["gift ideas", "handmade", "guide"],
      },
      {
        title: "How to Preserve Homemade Cakes",
        content: "To keep homemade cakes fresh, always let them cool completely before storing. Use an airtight container to prevent drying. If the cake has cream cheese or dairy frosting, store it in the refrigerator. For long-term preservation, wrap the un-iced layers in plastic wrap and freeze them for up to 3 months.",
        tags: ["baking", "cake", "tips"],
      },
      {
        title: "Benefits of Supporting Women Entrepreneurs",
        content: "When you buy from a woman-owned business, you are investing directly into communities. Women reinvest a large percentage of their income back into their families and local economies. Supporting women artisans helps close the gender gap and promotes sustainable, ethical business practices.",
        tags: ["empowerment", "business", "women"],
      },
      {
        title: "Top Handmade Self-Care Gifts",
        content: "Self-care is essential. Top handmade self-care gifts include artisanal soaps, organic bath bombs, hand-poured soy candles, and natural skincare creams. These items are often free from harsh chemicals and made with love, making them the perfect relaxing gift.",
        tags: ["self-care", "skincare", "gift ideas"],
      },
      {
        title: "5 Things to Check Before Buying Handmade Jewelry",
        content: "When buying handmade jewelry, always check the materials used, especially if you have allergies (look for hypoallergenic options). Inspect the clasps and closures for durability. Read the artisan's sizing guide carefully, ask about the care instructions, and verify the store's return policy.",
        tags: ["jewelry", "guide", "tips"],
      }
    ];

    // Clear existing to avoid duplicates if re-run
    await Blog.deleteMany();
    await Blog.insertMany(blogs);
    
    res.status(201).json({ message: 'Blogs seeded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { getBlogs, getBlogByIdOrSlug, seedBlogs };
