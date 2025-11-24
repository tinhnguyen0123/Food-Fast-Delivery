import React, { useEffect, useState } from "react";
import { Star, MessageSquare, Send, Sparkles, Filter } from "lucide-react";
import { toast } from "react-toastify";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function ReviewManagementPage() {
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all"); // all, responded, pending
    const [respondingTo, setRespondingTo] = useState(null);
    const [responseText, setResponseText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Get restaurant info from localStorage
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const restaurantId = localStorage.getItem("myRestaurantId") || user.restaurantId;

    // Load reviews
    useEffect(() => {
        if (!restaurantId) {
            setLoading(false);
            return;
        }
        loadReviews();
        loadStats();
    }, [restaurantId, filter]);

    const loadReviews = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");

            let url = `${API_BASE}/api/review/restaurant/${restaurantId}`;
            if (filter === "responded") {
                url += "?hasResponse=true";
            } else if (filter === "pending") {
                url += "?hasResponse=false";
            }

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Không thể tải đánh giá");
            const data = await res.json();
            setReviews(data.reviews || []);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/review/stats/restaurant/${restaurantId}`);
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Error loading stats:", error);
        }
    };

    const handleRespond = async (reviewId, isAutomatic = false) => {
        if (!isAutomatic && !responseText.trim()) {
            toast.error("Vui lòng nhập nội dung phản hồi");
            return;
        }

        try {
            setSubmitting(true);
            const token = localStorage.getItem("token");

            const res = await fetch(`${API_BASE}/api/review/${reviewId}/respond`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    text: responseText,
                    isAutomatic,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Không thể phản hồi");

            toast.success("Phản hồi thành công!");
            setRespondingTo(null);
            setResponseText("");
            loadReviews();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 p-8">
                <div className="max-w-6xl mx-auto">
                    <p className="text-center text-gray-600">Đang tải đánh giá...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Quản lý đánh giá
                    </h1>
                    <p className="text-gray-600">
                        Xem và phản hồi đánh giá từ khách hàng
                    </p>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Đánh giá trung bình</p>
                                    <p className="text-3xl font-bold text-gray-900">
                                        {stats.averageRating.toFixed(1)}
                                    </p>
                                </div>
                                <Star className="w-12 h-12 text-yellow-400 fill-yellow-400" />
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Tổng đánh giá</p>
                                    <p className="text-3xl font-bold text-gray-900">
                                        {stats.totalReviews}
                                    </p>
                                </div>
                                <MessageSquare className="w-12 h-12 text-blue-500" />
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">5 sao</p>
                                    <p className="text-3xl font-bold text-green-600">
                                        {stats.ratingDistribution[5] || 0}
                                    </p>
                                </div>
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">1-2 sao</p>
                                    <p className="text-3xl font-bold text-red-600">
                                        {(stats.ratingDistribution[1] || 0) + (stats.ratingDistribution[2] || 0)}
                                    </p>
                                </div>
                                <div className="flex">
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                <div className="bg-white rounded-lg shadow-md mb-6">
                    <div className="flex border-b">
                        <button
                            onClick={() => setFilter("all")}
                            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${filter === "all"
                                ? "text-blue-600 border-b-2 border-blue-600"
                                : "text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Tất cả ({reviews.length})
                        </button>
                        <button
                            onClick={() => setFilter("pending")}
                            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${filter === "pending"
                                ? "text-blue-600 border-b-2 border-blue-600"
                                : "text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Chưa phản hồi
                        </button>
                        <button
                            onClick={() => setFilter("responded")}
                            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${filter === "responded"
                                ? "text-blue-600 border-b-2 border-blue-600"
                                : "text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Đã phản hồi
                        </button>
                    </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-6">
                    {reviews.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-md p-12 text-center">
                            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">Chưa có đánh giá nào</p>
                        </div>
                    ) : (
                        reviews.map((review) => (
                            <div key={review._id} className="bg-white rounded-lg shadow-md p-6">
                                {/* Review Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                                            {review.userId?.name?.[0]?.toUpperCase() || "K"}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">
                                                {review.userId?.name || "Khách hàng"}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="flex">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star
                                                            key={star}
                                                            className={`w-4 h-4 ${star <= review.rating
                                                                ? "text-yellow-400 fill-yellow-400"
                                                                : "text-gray-300"
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        {review.productId?.name}
                                    </div>
                                </div>

                                {/* Review Comment */}
                                {review.comment && (
                                    <p className="text-gray-700 mb-4">{review.comment}</p>
                                )}

                                {/* Restaurant Response */}
                                {review.restaurantResponse ? (
                                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-sm font-semibold text-blue-900">
                                                Phản hồi của bạn
                                            </span>
                                            {review.restaurantResponse.isAutomatic && (
                                                <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded">
                                                    Tự động
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-700">
                                            {review.restaurantResponse.text}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            {new Date(review.restaurantResponse.respondedAt).toLocaleDateString("vi-VN")}
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        {respondingTo === review._id ? (
                                            <div className="space-y-3">
                                                <textarea
                                                    value={responseText}
                                                    onChange={(e) => setResponseText(e.target.value)}
                                                    placeholder="Nhập phản hồi của bạn..."
                                                    rows={3}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleRespond(review._id, false)}
                                                        disabled={submitting}
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                                    >
                                                        <Send className="w-4 h-4" />
                                                        Gửi phản hồi
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setRespondingTo(null);
                                                            setResponseText("");
                                                        }}
                                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                                    >
                                                        Hủy
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setRespondingTo(review._id)}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                                >
                                                    <MessageSquare className="w-4 h-4" />
                                                    Phản hồi thủ công
                                                </button>
                                                <button
                                                    onClick={() => handleRespond(review._id, true)}
                                                    disabled={submitting}
                                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                                >
                                                    <Sparkles className="w-4 h-4" />
                                                    Phản hồi tự động
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
