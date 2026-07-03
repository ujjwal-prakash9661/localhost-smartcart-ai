import Product from "../models/product.model.js"
import Order from "../models/order.model.js"
import InventoryTransaction from "../models/inventoryTransaction.model.js"

export const placeOrder = async (req, res) => {
  try {
    const { products, location, paymentMethod, paymentStatus } = req.body
    
    // Products should now be an array of { productId, quantity }
    const productIds = products.map(p => p.productId || p._id || p)
    const dbProducts = await Product.find({
      _id: { $in: productIds }
    })
    
    // Check inventory and prepare order items
    const orderItems = []
    const insufficientStock = []
    
    for (const item of products) {
      const productId = item.productId || item._id || item
      const quantity = item.quantity || 1
      
      const dbProduct = dbProducts.find(p => p._id.toString() === productId.toString())
      
      if (!dbProduct) {
        return res.status(404).json({ message: `Product ${productId} not found` })
      }
      
      if (dbProduct.inventory < quantity) {
        insufficientStock.push(`${dbProduct.title} (Only ${dbProduct.inventory} in stock)`)
        continue
      }
      
      orderItems.push({
        product: dbProduct._id,
        quantity,
        title: dbProduct.title,
        price: dbProduct.price,
        image: dbProduct.image
      })
    }
    
    if (insufficientStock.length > 0) {
      return res.status(400).json({ 
        message: "Insufficient stock for some products", 
        details: insufficientStock 
      })
    }

    const totalPrice = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)

    const order = await Order.create({
      user: req.user.id,
      products: orderItems,
      totalPrice,
      location: location,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus
    })
    
    // Decrement inventory and create transactions
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { inventory: -item.quantity }
      })
      
      await InventoryTransaction.create({
        product: item.product,
        type: "ORDER",
        quantity: item.quantity,
        price: item.price,
        totalValue: item.price * item.quantity,
        orderId: order._id
      })
    }

    res.json(order)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const trackOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    const order = await Order.findById(orderId).populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Verify the order belongs to the logged in user
    if (order.user.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('user', 'name email phone').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}