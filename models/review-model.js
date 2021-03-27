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
        type: String
    },
    text: {
        type: String
    }
});

module.exports = mongoose.model("Review", reviewSchema);
