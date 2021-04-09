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
        max: [10, "Average rating cannot be larger than 10."],
        get: a => a.toFixed(1)
    },
    reviewNum: {
        type: Number,
        min: [0, "Cannot have less than zero reviews"]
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
    }
});


movieSchema.statics.getById = function(id, callback) {
    this.findById(id)
    .populate({path: "similarMovies", select: "id poster title"})
    .exec(callback);
}

/*Search query for all valid search params*/
movieSchema.query.filterMovies = function(params) {
	return this.where("title").regex(new RegExp(".*" + params.title + ".*", "i"))
    /*.where("actors").regex(new RegExp(".*" + params.actors + ".*", "i"))*/
    .where("genre").regex(new RegExp(".*" + params.genre + ".*", "i"));
}

/*Find top movies*/
movieSchema.statics.getPopular = function(callback) {
    this.find()
    .where("reviewNum").gte(10)
    .limit(10)
    .sort("-avgRating -reviewNum")
    .select("id title poster")
	.exec(callback);
}

/*Find top movies*/
movieSchema.methods.getSimilar = function(callback) {
    this.model("Movie").find()
    .where("genre").in(this.genre)
    .where("_id").ne(this._id)
    .limit(10)
    .sort("-avgRating -reviewNum")
    .select("id title poster")
	.exec(callback);
}

/*Find all movies that satisfy search params*/
movieSchema.statics.getMovies = function(params, callback) {
    this.find()
    .filterMovies(params)
    .limit(10)
    .skip((params.page - 1) * 10)
    .sort("-avgRating")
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

movieSchema.methods.getPeople = function(callback){
	this.model("Role").find()
    .where("movie").equals(this._id)
	.populate([{path: "person", select: "name"}])
	.exec(callback);
};

movieSchema.methods.getReviews = function(callback){
	this.model("Review").find()
    .where("movie").equals(this._id)
    .populate([{path: "author", select: "username"}])
    .sort("-_id")
	.exec(callback);
};

movieSchema.methods.createReview = function(review, callback) {
    review.movie = this;
    this.model("Review").create(review, callback);
}

movieSchema.methods.updateAvg = function(callback) {
    let movie = this;
    this.model("Review").aggregate()
    .match({movie: this._id})
    .group({
        _id: null, 
        sum: { $sum: "$score"},
        "num": { "$sum": 1}
    })
    .project({
        avg: {$divide: ["$sum", "$num"]},
        _id: 0
    })
    .exec(function(err, result) {
        movie.avgRating = result[0].avg;
        movie.reviewNum++;
        movie.save(callback);
    });
}

movieSchema.statics.getActors = function(params, callback) {
    console.log(params);
    let Movie = this;
    if(params.actor === "") {
        console.log("hm");
        Movie.getMovies(params, callback);
        return
    }
    //see if any people match the query
    this.model("Person").find({name: new RegExp(params.actor, 'i')}, function(err, people) {
        if(err) console.log(err);
        else {
            Movie.getMovies(params, function(err, movies) {
                if(err) console.log(err);
                let response = [];
                movies.forEach(movie => {
                    Role.roleExists(movie, people, function(err, result) {
                        if(err) console.log(err);
                        response.push(movie);
                    }); 
                });
                console.log(response);
            });
        }
    });
}
/**
 * if(err) console.log(err);
                //see if this person is in this getRoles
                Role.idk(movies, people, function(err, results) {
                    if(err) console.log(err);
                    Movie.find({"_id": results}, callback);
                });  */
movieSchema.statics.help = function(actor, callback) {
    let Movie = this;
    //see if any people match the query
    this.model("Person").find({name: new RegExp(actor, 'i')}, function(err, people) {
        if(err) console.log(err);
        else if(!people) console.log("person dne");
        else {
            Movie.find(function(err, movies) {
                if(err) console.log(err);
                //see if this person is in this getRoles
                Role.idk(movies, people, callback);  
            });
        }
    });
}

movieSchema.methods.hasActor = function(actor, callback) {
    let movie = this._id;
    //see if any people match the query
    this.model("Person").find({name: new RegExp(actor, 'i')}, function(err, results) {
        if(err) console.log(err);
        else if(!results) console.log("person dne");
        else {
            //see if this person is in this movie
            Role.roleExists(movie, results, function(err, result) {
                if(err) console.log(err);
                if(result) console.log(result);
            });    
        }
    });
}

movieSchema.methods.createRoles = function(people, callback) {
    let roles = [];
    people.writers.forEach(person => roles.push({movie: this._id, person: person._id, type: "writer"}));
    people.directors.forEach(person => roles.push({movie: this._id, person: person._id, type: "director"}));
    people.actors.forEach(person => roles.push({movie: this._id, person: person._id, type: "actor"}));

    this.model("Role").create(roles, callback);
}


module.exports = mongoose.model("Movie", movieSchema);