const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let userSchema = Schema({
    username: {
        type: String,
        unique: true,
        lowercase: true,
        required: [true, "User must have a username."]
    },
    password: {
        type: String,
        required: [true, "User must have a password."]
    },
    type: {
        type: String,
        default: "regular",
        enum: ["regular", "contributor"]
    },
    moviesWatched: {
        type: [{type: Schema.Types.ObjectId, ref: "Movie"}]
    },
    alerts: [{
        senderType: {
            type: String,
            enum: ["Person", "User"],
            required: [true, "Alert must specify sender type."]
        },
        sender: {
            type: Schema.Types.ObjectId, 
            refPath: "alerts.senderType",
            required: [true, "Alert needs a sender."]
        },
        itemType: {
            type: String,
            enum: ["Review", "Movie"],
            required: [true, "Alert must specify item type."]
        },
        item: {
            type: Schema.Types.ObjectId,
            refPath: "alerts.itemType",
            required: [true, "Alert needs an item."]
        }
    }]
});


/*Return whether a user with the given username already exits*/
userSchema.statics.usernameTaken = function(username, callback) {
    this.exists({username: username}, callback);
}


/*Return a user with the given username*/
userSchema.statics.findByUsername = function(username, callback) {
    this.findOne()
    .where("username").equals(username)
    .select("-password")
    .populate({
        path: "moviesWatched", 
        select: "title poster"
    })
    .exec(callback);
}


/*Populate a user's watch list with full movie info*/
userSchema.methods.populateMovies = function(callback) {
    this.populate({
        path: "moviesWatched", 
        select: "-plot", 
    })
    .execPopulate(callback);
}


/*Add a movie to a user's watchlist*/
userSchema.methods.addMovie = function(id, callback) {
    this.updateOne({$addToSet: {moviesWatched: id}}, callback);
    this.model("Movie").updateWatchCount(id, 1);
}

/*Remove a movie from a user's watchlist*/
userSchema.methods.removeMovie = function(id, callback) {
    this.updateOne({$pull: {moviesWatched: id}}, callback);
    this.model("Movie").updateWatchCount(id, -1);
}

/*Return if a particular user has watched a particular movie*/
userSchema.statics.hasWatched = function(username, movie, callback) {
    this.exists({$and: [
        {username: username}, 
        {moviesWatched: movie}
    ]}, callback);
}


/*Get a list of recommended movies for a user*/
userSchema.methods.getSuggestions = function(callback) {
    let user = this;
    //if no movies in watchlist, return most popular movies
    if(this.moviesWatched.length == 0) {
        this.model("Movie").getPopular(callback);
        return;
    }
    //else return movies based on user's top watched genres
    this.model("User").getTopGenres(this._id, function(err, genres) {
        if(err) console.log(err);

        user.model("Movie").find()
        .where("_id").nin(user.moviesWatched)
        .where("genre").in(genres)
        .limit(10)
        .sort("-avgRating -reviewNum")
        .select("title poster")
        .exec(callback);
    });
}

/*Return a list of a user's top three watched genres*/
userSchema.statics.getTopGenres = function(id, callback) {
    this.aggregate()
    .match({_id: id})
    .lookup({ //populate watchlist
        from: "movies",
        localField: "moviesWatched", 
		foreignField: "_id", 
		as: "movies"
    })
    .unwind("$movies")
    .project({ //get genres
        genres: "$movies.genre"
    })
    .unwind("$genres")
    .group({ //get the number of each genre
        "_id": "$genres", 
        "count": {"$sum": 1}
    })
    .sort({count: -1})
    .limit(3)
    .exec(function(err, results) {
        //return only the genre values
        callback(err, results.map(result => result._id));
    });
}


/*Get a list of all the people a user follows*/
userSchema.methods.getPeopleFollowed = function(callback){
	this.model("Connection").find()
    .where("follower").equals(this._id)
    .where("type").equals("Person")
	.populate({path: "followee", select: "id name"})
    .exec(function(err, results) {
        //format response data
        let res = results.map(result => result.followee);
        callback(err, res);
    });
};

/*Get a list of all the users a user follows*/
userSchema.methods.getUsersFollowed = function(callback){
    //only get followee
	this.model("Connection").find()
    .where("follower").equals(this._id)
    .where("type").equals("User")
	.populate([{path: "followee", select: "username"}])
	.exec(function(err, results) {
        //format response data
        let res = results.map(result => result.followee);
        callback(err, res);
    });
};


/*Get a list of other users who follow the user*/
userSchema.methods.getFollowers = function(callback){
	this.model("Connection").find()
    .where("followee").equals(this._id)
    .select("follower -_id")
	.exec(callback);
}


/*Return if a user is following another user*/
userSchema.statics.isFollowing = function(user, followee, callback) {
    let User = this;
    //get user id
    this.findOne()
    .where("username").equals(user)
    .select("_id")
    .exec(function(err, userID) {
        User.model("Connection").exists({
            follower: userID,
            followee: followee
        }, callback);
    });
}


/*Add an alert to a set of users' alert lists*/
userSchema.statics.sendAlert = function(recievers, alert, callback) {
    this.updateMany({_id: recievers}, {$addToSet: {alerts: alert}}, callback);
}

/*Remove an alert from the user's alert list*/
userSchema.methods.removeAlert = function(alertID, callback) {
    this.updateOne({$pull: {alerts: {_id: alertID}}}, callback);
}


/*Validate a login in request, return user with username and password if exists*/
userSchema.statics.login = function(username, password, callback) {
    this.findOne()
    .where("username").equals(username)
    .where("password").equals(password)
    .select("username type")
    .exec(callback);
}


/*Get a user & their alerts*/
userSchema.statics.getInfo = function(username, callback) {
    this.findOne()
    .where("username").equals(username)
    .populate({
        path: "alerts.sender",
        select: "name username"
    })
    .populate({
        path: "alerts.item",
        select: "movie title",
        populate: {
            path: "movie",
            select: "title -_id"
        }
    })
    .select("-password")
    .exec(callback);
}


/*Change the user's type*/
userSchema.methods.changeType = function(type, callback) {
    this.type = type;
    this.save(callback);
}

module.exports = mongoose.model("User", userSchema);
