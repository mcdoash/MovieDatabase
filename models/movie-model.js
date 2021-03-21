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


/*Search query for all valid search params*/
movieSchema.query.filterMovies = function(params){
	return this.where("title").regex(new RegExp(".*" + params.title + ".*", "i"))
    .where("actors").regex(new RegExp(".*" + params.actors + ".*", "i"))
    .where("genre").regex(new RegExp(".*" + params.genre + ".*", "i"));
}

/*Find all movies that satisfy search params*/
movieSchema.statics.getMovies = function(params, callback){
    this.find()
    .filterMovies(params)
    .limit(10)
    .skip((params.page - 1) * 10)
    .sort("rating")
    .select("-plot -directors -writers -actors -similarMovies")
	.exec(callback);
}

/*Return the count of movies that satisfy search params*/
movieSchema.statics.getMovieNum = function(params, callback){
    this.find()
    .filterMovies(params)
    .countDocuments()
	.exec(callback);
}


module.exports = mongoose.model("Movie", movieSchema);