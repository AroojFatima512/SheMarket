import mongoose from 'mongoose';
import slugify from '../utils/slugify.js';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    content: { type: String, required: true },
    author: { type: String, default: 'SHEMARKET Editorial' },
    tags: { type: [String] },
    image: { type: String },
  },
  {
    timestamps: true,
  }
);

blogSchema.pre('save', async function () {
  if (this.isModified('title') || !this.slug) {
    this.slug = slugify(this.title);
  }
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
