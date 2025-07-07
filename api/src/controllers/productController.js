const { Product } = require('../models');

exports.createProduct = async (req, res) => {
  try {
    const { name, price } = req.body;
    const product = await Product.create({ name, price, user_id: req.user.id });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getProduct = async (req, res) => {
  const product = await Product.findOne({ where: { id: req.params.id, user_id: req.user.id } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findOne({ where: { id: req.params.id, user_id: req.user.id } });
  if (!product) return res.status(404).json({ error: 'Not found' });

  await product.update(req.body);
  res.json(product);
};

exports.deleteProduct = async (req, res) => {
  const deleted = await Product.destroy({ where: { id: req.params.id, user_id: req.user.id } });
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
};
