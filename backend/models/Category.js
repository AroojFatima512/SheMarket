import mongoose from 'mongoose';

import slugify from '../utils/slugify.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, unique: true, sparse: true },
    description: { type: String },
    image: { type: String },
  },
  {
    timestamps: true,
  }
);

categorySchema.pre('save', async function () {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name);
  }
});

const Category = mongoose.model('Category', categorySchema);
export default Category;
