import express from "express";
import ReviewController from "../controllers/review.controllers.js";
import { verifyToken, ensureNotSuspended } from "../middlewares/auth.js";

const router = express.Router();

// ✅ Tạo review mới (customer only, cần đăng nhập)
router.post(
    "/",
    verifyToken,
    ensureNotSuspended,
    ReviewController.createReview
);

// ✅ Lấy reviews của một product (public, không cần đăng nhập)
router.get(
    "/product/:productId",
    ReviewController.getProductReviews
);

// ✅ Lấy thống kê của product (public)
router.get(
    "/stats/product/:productId",
    ReviewController.getProductStats
);

// ✅ Lấy thống kê của restaurant (public)
router.get(
    "/stats/restaurant/:restaurantId",
    ReviewController.getRestaurantStats
);

// ✅ Lấy reviews của restaurant (restaurant owner hoặc admin)
router.get(
    "/restaurant/:restaurantId",
    verifyToken,
    ensureNotSuspended,
    ReviewController.getRestaurantReviews
);

// ✅ Phản hồi review (restaurant owner hoặc admin)
router.put(
    "/:reviewId/respond",
    verifyToken,
    ensureNotSuspended,
    ReviewController.respondToReview
);

// ✅ Lấy reviews của user cho một order (customer)
router.get(
    "/order/:orderId",
    verifyToken,
    ensureNotSuspended,
    ReviewController.getUserReviewsForOrder
);

export default router;
