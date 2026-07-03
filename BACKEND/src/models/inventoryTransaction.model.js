import mongoose from "mongoose"

const schema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    type: {
        type: String,
        enum: ["ADD", "REMOVE", "ORDER", "RESTOCK"],
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    totalValue: {
        type: Number,
        required: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order"
    }
}, { timestamps: true });

const inventoryTransactionModel = mongoose.model("InventoryTransaction", schema)

export default inventoryTransactionModel
