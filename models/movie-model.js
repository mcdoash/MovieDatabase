const mongoose = require("mongoose");
const Schema = mongoose.Schema;
let Role = require("../models/role-model");
let Person = require("../models/person-model");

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
    similarMovies: {
        type: [{type: Schema.Types.ObjectId, ref: "Movie"}], 
        required: [true, "Movie needs at least one similar movie."]
    }
});


/*Search query for all valid search params*/
movieSchema.query.filterMovies = function(params) {
	return this.where("title").regex(new RegExp(".*" + params.title + ".*", "i"))
    /*.where("actors").regex(new RegExp(".*" + params.actors + ".*", "i"))*/
    .where("genre").regex(new RegExp(".*" + params.genre + ".*", "i"));
}

/*Find all movies that satisfy search params*/
movieSchema.statics.getMovies = function(params, callback) {
    this.find()
    .filterMovies(params)
    .limit(10)
    .skip((params.page - 1) * 10)
    .sort("rating")
    .select("-plot -similarMovies")
	.exec(callback);
}

/*Return the count of movies that satisfy search params*/
movieSchema.statics.getMovieNum = function(params, callback) {
    this.find()
    .filterMovies(params)
    .countDocuments()
	.exec(callback);
}

movieSchema.methods.hasActor = function(actor, callback) {
    Person.find({name: new RegExp(actor, 'i')}, function(err, results) {
        results.forEach(result => {
            console.log(result.name);
            Role.findRole(this, result, function(err, result) {
                if(err) console.log(err);
                if(result) return true;
            });    
        return false;
        });
    });
}

movieSchema.methods.getActors = function(actor, callback) {
    //see if any people match the query
    this.model("Person").find({name: new RegExp(actor, 'i')}, function(err, results) {
        if(err) console.log(err);
        else if(!results) console.log("person dne");
        else {
            //see if this person is in this movie
            results.forEach(result => {
                console.log(result._id);
                Role.where("movie").equals(this._id)
                /*.where("person").equals(result)*/
                .exec(function(err, result) {
                    if(err) console.log(err);
                    else console.log(result);
                });
            });
        }
    });
}


module.exports = mongoose.model("Movie", movieSchema);