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
        required: function() { //if text
            return this.text != null && this.text != "";
        }
    },
    text: {
        type: String,
        required: function() { //if summary 
            return this.summary != null && this.summary != "";
        }
    }
});

/*Get all of a user's reviews*/
reviewSchema.statics.getUserReviews = function(userId, callback) {
    this.find({author: userId})
    .populate({path: "movie", select: "title id"})
    .exec(callback);
}

/*Get a single review*/
reviewSchema.statics.getReview = function(id, callback) {
    this.findById(id)
    .populate({path: "movie", select: "title id"})
    .exec(callback);
}

module.exports = mongoose.model("Review", reviewSchema);
