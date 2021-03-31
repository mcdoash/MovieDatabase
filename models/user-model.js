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
        id: {
            type: String,
            required: true
        },
        type: {
            type: String,
        },
        sender: {
            type: Schema.Types.ObjectId,
            required: true
        },
        item: {
            type: Schema.Types.ObjectId,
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

userSchema.methods.changeType = function(type, callback) {
    this.type = type;
    this.save(callback);
}

userSchema.methods.populateMovies = function(callback) {
    this.populate({path: "moviesWatched", select: "-plot -similarMovies"})
    .execPopulate(callback);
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
	.populate([{path: "followee", select: "id username"}])
	.exec(callback);
};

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
    .select("username alerts type")
    .exec(callback);
}

userSchema.statics.getType = function(username, callback) {
    this.findOne()
    .where("username").equals(username)
    .select("type")
    .exec(callback);
}

module.exports = mongoose.model("User", userSchema);
