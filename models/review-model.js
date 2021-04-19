const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let reviewSchema = Schema({
    movie: {
        type: Schema.Types.ObjectId, 
        ref: "Movie", 
        required: true
    },
    author: {
        type: Schema.Types.ObjectId, 
        ref: "User", 
        required: true
    },
    score: {
        type: Number,
        min: 0, 
        max: 10,
        required: true
    },
    summary: {
        type: String,
        required: function() {
            return this.text != null;
        }
    },
    text: {
        type: String,
        required: function() {
            return this.summary != null;
        }
    }
});

reviewSchema.statics.getUserReviews = function(userId, callback) {
    this.find({author: userId})
    .populate({path: "movie", select: "title id"})
    .exec(callback);
}

reviewSchema.statics.getReview = function(id, callback) {
    this.findById(id)
    .populate({path: "movie", select: "title id"})
    .exec(callback);
}

module.exports = mongoose.model("Review", reviewSchema);
