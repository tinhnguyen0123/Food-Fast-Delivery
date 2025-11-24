import mongoose from "mongoose";

// Schema cho phản hồi của nhà hàng
const RestaurantResponseSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    isAutomatic: { type: Boolean, default: false },
    respondedAt: { type: Date, default: Date.now },
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

// Schema chính cho Review
const ReviewSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    rating: { 
      type: Number, 
      required: true, 
      min: 1, 
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be an integer between 1 and 5"
      }
    },
    comment: { type: String, trim: true },
    restaurantResponse: { type: RestaurantResponseSchema, default: null },
  },
  { timestamps: true }
);

// Index để tìm kiếm nhanh và đảm bảo không trùng lặp
ReviewSchema.index({ orderId: 1, productId: 1, userId: 1 }, { unique: true });
ReviewSchema.index({ productId: 1 });
ReviewSchema.index({ restaurantId: 1 });

export default mongoose.model("Review", ReviewSchema);
