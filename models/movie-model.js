const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let movieSchema = Schema({
    title: {
        type: String, 
        required: [true, "Movie needs a title."]
    },
    released: {
        type: Date, 
        required: [true, "Movie needs a release date."]
    },
    plot: {
        type: String, 
        required: [true, "Movie needs a plot."]
    },
    rating: {
        type: String, 
        default: "Not Rated"
    },
    avgRating: {
        type: Number, 
        min: [0, "Average rating must be greater than 0."], 
        max: [10, "Average rating cannot be larger than 10."]
    },
    runtime: {
        type: String, 
        required: [true, "Movie needs a runtime."]
    },
    genre: {
        type: [String], 
        required: [true, "Movie needs at least one genre."]
    },
    awards: {
        type: String, 
        default: "None"
    },
    poster: {
        type: String, 
        default: "/images/default-img.jpg"
    },
    reviews: {
        type: [Schema.Types.ObjectId]
    },
    directors: {
        type: [String], 
        required: [true, "Movie needs at least one director."]
    },
    writers: {
        type: [String], 
        required: [true, "Movie needs at least one writer."]
    },
    actors: {
        type: [String], 
        required: [true, "Movie needs at least one actor."]
    },
    similarMovies: {
        type: [Schema.Types.ObjectId], 
        required: [true, "Movie needs at least one similar movie."]
    }
});

module.exports = mongoose.model("Movie", movieSchema);
