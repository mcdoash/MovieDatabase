const mongoose = require("mongoose");
const Schema = mongoose.Schema;
let Role = require("../models/role-model");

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
        default: 0, //0 = no reviews
        get: a => a.toFixed(1) //round decimal points
    },
    reviewNum: {
        type: Number,
        default: 0,
        min: [0, "Cannot have negative reviews."]
    },
    timesWatched: {
        type: Number,
        default: 0,
        min: [0, "Cannot be watched negative times."]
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
        default: "N/A"
    },
    poster: {
        type: String, 
        default: "/images/default-img.jpg"
    }
});


/*Get top movies*/
movieSchema.statics.getPopular = function(callback) {
    this.find()
    .where("reviewNum").gte(10)
    .where("timesWatched").gte(15)
    .sort("-timesWatched -avgRating -reviewNum")
    .limit(10)
    .select("title poster")
	.exec(callback);
}

/*Find movies with the same genre*/
movieSchema.methods.getSimilar = function(callback) {
    let Movie = this.model("Movie");
    Movie.find()
    .where("genre").in(this.genre)
    .where("_id").ne(this._id)
    .sort("-timesWatched -avgRating -reviewNum")
    .limit(10)
    .select("title poster")
	.exec(function(err, results) {
        //in case a movie is created with only new genres/not enough results
        if(results.length == 0) {
            Movie.getPopular(callback);
        }
        else {
            callback(err, results);
        }
    });
}


/*Get movies based on search queries*/
movieSchema.statics.getMovies = function(params, callback) {
    //skip people search if not needed
    if(params.person === "") {
        this.searchMovies(params, callback);
        return
    }
    //create regex for multiple people
    let personRegex = "";
    if(Array.isArray(params.person)) {
        params.person.forEach(person => {
            //escape periods
            person = person.replace(/\./g, "\\.");
            personRegex += ".*" + person + ".*|";
        });
        //remove last |
        personRegex = personRegex.slice(0, -1);
    }
    else  {
        params.person = params.person.replace(/\./g, "\\.");
        personRegex = ".*" + params.person + ".*";
    }
    
    //create regex for multiple genres
    let genreRegex = params.genre;
    if(Array.isArray(params.genre)) {
        genreRegex = params.genre.join("|");
    }
    
    //search roles for matching results
    this.model("Role").aggregate()
    .lookup({ //populate people
        from: "people",
        localField: "person",
        foreignField: "_id", 
        as: "person"
    })
    .unwind("$person")
    .match({ //find matching person
        "person.name": {
            $regex: personRegex, 
            $options: "i"
        }
    })
    .group({ //remove duplicates
        _id: null, 
        movie: {$addToSet: "$movie"}
    })
    .lookup({ //populate movies
        from: "movies",
        localField: "movie",
        foreignField: "_id", 
        as: "movie"
    })
    .unwind("$movie")
    .match({ //filter movies
        "movie.genre": {
            $regex: genreRegex, 
            $options: "i"
        },
        "movie.title": {
            $regex: ".*" + params.title + ".*", 
            $options: "i"
        }
    })
    .sort("-timesWatched -movie.avgRating -movie.reviewNum")
    .group({ //count results
        _id: null, 
        count: {$sum: 1},
        movie: {$push: "$movie"}
    })
    .project({ //pagination
        movies: {$slice: ["$movie", (params.page - 1) * 10, 10]},
        count: "$count",
        _id: 0
    })
    .exec(function(err, results) {
        let response = {};
        
        //handle no results
        if(!results.length) { 
            response.movies = [];
            response.resultNum = 0;
        }
        else {
            response.movies = results[0].movies;
            response.resultNum = results[0].count;
        }
        callback(err, response);
    });
}


/*Find all movies that satisfy search params which do not include people*/
movieSchema.statics.searchMovies = function(params, callback) {
    let Movie = this;
    this.find()
    .filterMovies(params)
    .sort("-timesWatched -avgRating -reviewNum")
    .limit(10)
    .skip((params.page - 1) * 10)
    .select("-plot")
	.exec(function(err, movies) {
        //get the total count of matching movies
        Movie.getMovieNum(params, function(err, num) {
            let response = {};
            response.movies = movies;
            response.resultNum = num;

            callback(err, response);
        })
    });
}
    
/*Search query for all valid search params*/
movieSchema.query.filterMovies = function(params) {
    let genreRegex = params.genre;
    if(Array.isArray(params.genre)) {
        genreRegex = params.genre.join("|");
    }
	return this
    .where("title").regex(new RegExp(".*" + params.title + ".*", "i"))
    .where("genre").regex(new RegExp(genreRegex, "i"));
}

/*Return the count of movies that satisfy search params*/
movieSchema.statics.getMovieNum = function(params, callback) {
    this.find()
    .filterMovies(params)
    .countDocuments()
	.exec(callback);
}


/*Get all people who were in the movie*/
movieSchema.methods.getPeople = function(callback){
	this.model("Role").find()
    .where("movie").equals(this._id)
	.populate("person")
	.exec(function(err, results) {
        //separate into types fo only need to query once
        let response = {};

        //get directors
        let d = results.filter(role => role.type === "director");
        response.directors = d.map(role => role.person);
        
        //get writers
        let w = results.filter(role => role.type === "writer");
        response.writers = w.map(role => role.person);

        //get actors
        let a = results.filter(role => role.type === "actor");
        response.actors = a.map(role => role.person);

        callback(err, response);
    });
};

/*Get all reviews associated with the movie*/
movieSchema.methods.getReviews = function(callback){
	this.model("Review").find()
    .where("movie").equals(this._id)
    .populate([{path: "author", select: "username"}])
    .sort("-_id") //by creation date
	.exec(callback);
};

/*Get 5 most recent reviews associated with the movie*/
movieSchema.methods.getRecentReviews = function(callback){
	this.model("Review").find()
    .where("movie").equals(this._id)
    .populate([{path: "author", select: "username"}])
    .sort("-_id") //by creation date
    .limit(5)
	.exec(callback);
};

/*Add a review to the movie*/
movieSchema.methods.createReview = function(review, callback) {
    review.movie = this;
    this.model("Review").create(review, callback);
}


/*Update the movie's average and review number*/
movieSchema.methods.updateAvg = function(callback) {
    let movie = this;
    this.model("Review").aggregate()
    .match({ //get all reviews for the movie
        movie: this._id
    })
    .group({ //calc score sum and number
        _id: null, 
        sum: {$sum: "$score"},
        "num": {"$sum": 1}
    })
    .project({ //calc average
        avg: {$divide: ["$sum", "$num"]},
        _id: 0
    })
    .exec(function(err, result) {
        movie.avgRating = result[0].avg;
        movie.reviewNum++;
        movie.save(callback);
    });
}

/*Create roles for each pereson in the movie*/
movieSchema.methods.createRoles = function(people, callback) {
    let roles = [];
    people.writers.forEach(person => roles.push({movie: this._id, person: person._id, type: "writer"}));

    people.directors.forEach(person => roles.push({movie: this._id, person: person._id, type: "director"}));

    people.actors.forEach(person => roles.push({movie: this._id, person: person._id, type: "actor"}));

    this.model("Role").create(roles, callback);
}

movieSchema.statics.updateWatchCount = function(id, count) {
    this.updateOne({_id: id}, {$inc: {timesWatched: count}}).exec();
}

module.exports = mongoose.model("Movie", movieSchema);