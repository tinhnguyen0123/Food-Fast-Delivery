import React, { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "react-toastify";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function ReviewForm({ orderId, productId, productName, onSuccess, existingReview }) {
    const [rating, setRating] = useState(existingReview?.rating || 0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState(existingReview?.comment || "");
    const [submitting, setSubmitting] = useState(false);

    // Update state if existingReview changes
    React.useEffect(() => {
        if (existingReview) {
            setRating(existingReview.rating);
            setComment(existingReview.comment || "");
        }
    }, [existingReview]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (rating === 0) {
            toast.error("Vui lòng chọn số sao đánh giá");
            return;
        }

        try {
            setSubmitting(true);
            const token = localStorage.getItem("token");

            const res = await fetch(`${API_BASE}/api/review`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    orderId,
                    productId,
                    rating,
                    comment: comment.trim(),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Không thể gửi đánh giá");
            }

            toast.success("Đánh giá thành công!");

            if (onSuccess) {
                onSuccess(data.review);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (existingReview) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="font-semibold text-gray-800 mb-4 flex justify-between items-center">
                    <span>Đánh giá: {productName}</span>
                    <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        Đã đánh giá
                    </span>
                </h4>

                <div className="space-y-4">
                    {/* Read-only Rating */}
                    <div>
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`w-6 h-6 ${star <= rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                        }`}
                                />
                            ))}
                            <span className="ml-2 text-sm font-medium text-gray-700">
                                {rating === 1 && "Rất tệ"}
                                {rating === 2 && "Tệ"}
                                {rating === 3 && "Bình thường"}
                                {rating === 4 && "Tốt"}
                                {rating === 5 && "Tuyệt vời"}
                            </span>
                        </div>
                    </div>

                    {/* Read-only Comment */}
                    {comment && (
                        <div className="bg-gray-50 p-3 rounded-lg text-gray-700 text-sm">
                            {comment}
                        </div>
                    )}

                    {/* Restaurant Response */}
                    {existingReview.restaurantResponse && (
                        <div className="mt-4 pl-4 border-l-4 border-blue-500 bg-blue-50 p-3 rounded-r-lg">
                            <p className="text-xs font-bold text-blue-800 mb-1">
                                Phản hồi từ nhà hàng
                            </p>
                            <p className="text-sm text-gray-800">
                                {existingReview.restaurantResponse.text}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                                {new Date(existingReview.restaurantResponse.respondedAt).toLocaleDateString("vi-VN")}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="font-semibold text-gray-800 mb-4">
                Đánh giá: {productName}
            </h4>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Star Rating */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chất lượng món ăn
                    </label>
                    <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="transition-transform hover:scale-110 focus:outline-none"
                            >
                                <Star
                                    className={`w-8 h-8 ${star <= (hoverRating || rating)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                        }`}
                                />
                            </button>
                        ))}
                        {rating > 0 && (
                            <span className="ml-2 text-sm text-gray-600">
                                {rating === 1 && "Rất tệ"}
                                {rating === 2 && "Tệ"}
                                {rating === 3 && "Bình thường"}
                                {rating === 4 && "Tốt"}
                                {rating === 5 && "Tuyệt vời"}
                            </span>
                        )}
                    </div>
                </div>

                {/* Comment */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nhận xét của bạn (không bắt buộc)
                    </label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        maxLength={500}
                        placeholder="Chia sẻ trải nghiệm của bạn về món ăn này..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        {comment.length}/500 ký tự
                    </p>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={submitting || rating === 0}
                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting ? "Đang gửi..." : "Gửi đánh giá"}
                </button>
            </form>
        </div>
    );
}
