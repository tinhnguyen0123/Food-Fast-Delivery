import ReviewService from "../services/review.services.js";

class ReviewController {
    // POST /api/review - Tạo review mới
    async createReview(req, res) {
        try {
            const userId = req.user._id;
            const { orderId, productId, rating, comment } = req.body;

            if (!orderId || !productId || !rating) {
                return res.status(400).json({
                    message: "Thiếu thông tin bắt buộc: orderId, productId, rating"
                });
            }

            const review = await ReviewService.submitReview(userId, {
                orderId,
                productId,
                rating: parseInt(rating),
                comment,
            });

            return res.status(201).json({
                message: "Đánh giá thành công",
                review,
            });
        } catch (error) {
            console.error("Error creating review:", error);
            return res.status(400).json({
                message: error.message || "Không thể tạo đánh giá",
            });
        }
    }

    // GET /api/review/product/:productId - Lấy reviews của product
    async getProductReviews(req, res) {
        try {
            const { productId } = req.params;
            const { page = 1, limit = 10 } = req.query;

            const result = await ReviewService.getProductReviews(productId, {
                page: parseInt(page),
                limit: parseInt(limit),
            });

            return res.status(200).json(result);
        } catch (error) {
            console.error("Error getting product reviews:", error);
            return res.status(500).json({
                message: error.message || "Không thể lấy danh sách đánh giá",
            });
        }
    }

    // GET /api/review/restaurant/:restaurantId - Lấy reviews của restaurant
    async getRestaurantReviews(req, res) {
        try {
            const { restaurantId } = req.params;
            const userId = req.user._id;
            const userRole = req.user.role;
            const { page = 1, limit = 20, hasResponse } = req.query;

            const options = {
                page: parseInt(page),
                limit: parseInt(limit),
            };

            // Filter theo trạng thái phản hồi
            if (hasResponse === "true") {
                options.hasResponse = true;
            } else if (hasResponse === "false") {
                options.hasResponse = false;
            }

            const result = await ReviewService.getRestaurantReviews(
                restaurantId,
                userId,
                userRole,
                options
            );

            return res.status(200).json(result);
        } catch (error) {
            console.error("Error getting restaurant reviews:", error);
            return res.status(403).json({
                message: error.message || "Không thể lấy danh sách đánh giá",
            });
        }
    }

    // PUT /api/review/:reviewId/respond - Phản hồi review
    async respondToReview(req, res) {
        try {
            const { reviewId } = req.params;
            const userId = req.user._id;
            const userRole = req.user.role;
            const { text, isAutomatic = false } = req.body;

            // Nếu không phải automatic thì phải có text
            if (!isAutomatic && !text) {
                return res.status(400).json({
                    message: "Vui lòng nhập nội dung phản hồi"
                });
            }

            const review = await ReviewService.respondToReview(
                reviewId,
                userId,
                userRole,
                { text, isAutomatic: isAutomatic === true || isAutomatic === "true" }
            );

            return res.status(200).json({
                message: "Phản hồi thành công",
                review,
            });
        } catch (error) {
            console.error("Error responding to review:", error);
            return res.status(403).json({
                message: error.message || "Không thể phản hồi đánh giá",
            });
        }
    }

    // GET /api/review/stats/product/:productId - Thống kê product
    async getProductStats(req, res) {
        try {
            const { productId } = req.params;
            const stats = await ReviewService.getProductStats(productId);
            return res.status(200).json(stats);
        } catch (error) {
            console.error("Error getting product stats:", error);
            return res.status(500).json({
                message: error.message || "Không thể lấy thống kê",
            });
        }
    }

    // GET /api/review/stats/restaurant/:restaurantId - Thống kê restaurant
    async getRestaurantStats(req, res) {
        try {
            const { restaurantId } = req.params;
            const stats = await ReviewService.getRestaurantStats(restaurantId);
            return res.status(200).json(stats);
        } catch (error) {
            console.error("Error getting restaurant stats:", error);
            return res.status(500).json({
                message: error.message || "Không thể lấy thống kê",
            });
        }
    }

    // GET /api/review/order/:orderId - Lấy reviews của user cho order
    async getUserReviewsForOrder(req, res) {
        try {
            const { orderId } = req.params;
            const userId = req.user._id;

            const reviews = await ReviewService.getUserReviewsForOrder(userId, orderId);

            return res.status(200).json(reviews);
        } catch (error) {
            console.error("Error getting user reviews for order:", error);
            return res.status(403).json({
                message: error.message || "Không thể lấy danh sách đánh giá",
            });
        }
    }
}

export default new ReviewController();
