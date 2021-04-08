const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let userSchema = Schema({
    username: {
        type: String,
        unique: true,
        required: true
    },
    password: {
        type: String,
        required: true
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
            required: true
        },
        sender: {
            type: Schema.Types.ObjectId, 
            refPath: "alerts.senderType",
            required: true
        },
        itemType: {
            type: String,
            enum: ["Review", "Movie"],
            required: true
        },
        item: {
            type: Schema.Types.ObjectId,
            refPath: "alerts.itemType",
            required: true
        }
    }]
});

userSchema.statics.findByUsername = function(username, callback) {
    this.findOne({username: new RegExp(username, 'i')})
    .select("-password")
    .populate({path: "moviesWatched", select: "id title poster"})
    .populate({path: "peopleFollowed", select: "id name"})
    .populate({path: "usersFollowed", select: "id username"})
    .exec(callback);
}

userSchema.methods.populateMovies = function(callback) {
    this.populate({path: "moviesWatched", select: "-plot"})
    .execPopulate(callback);
}

userSchema.methods.getSuggestions = function(callback) {
    this.model("Movie").find()
    .where("_id").ne(this.moviesWatched)
    .limit(10)
    .exec(callback);
}

userSchema.methods.getPeopleFollowed = function(callback){
	this.model("Connection").find()
    .where("follower").equals(this._id)
    .where("type").equals("Person")
	.populate({path: "followee", select: "id name"})
	.exec(callback);
};

userSchema.methods.getUsersFollowed = function(callback){
    //only get followee
	this.model("Connection").find()
    .where("follower").equals(this._id)
    .where("type").equals("User")
	.populate([{path: "followee", select: "username"}])
	.exec(callback);
};

userSchema.methods.getFollowers = function(callback){
	this.model("Connection").find()
    .where("followee").equals(this._id)
    .select("follower -_id")
	.exec(callback);
}

userSchema.statics.sendAlert = function(recievers, alert, callback) {
    this.updateMany({_id: recievers}, {$addToSet: {alerts: alert}}, callback);
}

userSchema.methods.removeAlert = function(alertID, callback) {
    this.updateOne({$pull: {alerts: {_id: alertID}}}, callback);
}

userSchema.statics.login = function(username, password, callback) {
    this.findOne()
    .where("username").equals(username)
    .where("password").equals(password)
    .select("username")
    .exec(callback);
}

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
    .select("username alerts type")
    .exec(callback);
}

userSchema.statics.getType = function(username, callback) {
    this.findOne()
    .where("username").equals(username)
    .select("type")
    .exec(callback);
}

userSchema.methods.changeType = function(type, callback) {
    this.type = type;
    this.save(callback);
}

module.exports = mongoose.model("User", userSchema);
