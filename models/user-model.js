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
        default: "regular"
    },
    reviews: {
        type: [Schema.Types.ObjectId]
    },
    moviesWatched: {
        type: [Schema.Types.ObjectId]
    },
    usersFollowed: {
        type: [Schema.Types.ObjectId]
    },
    peopleFollowed: {
        type: [Schema.Types.ObjectId]
    },
    followers: {
        type: [Schema.Types.ObjectId]
    },
    alerts: [{
        type: {
            id: String,
            type: String,
            sender: Schema.Types.ObjectId,
            item: Schema.Types.ObjectId
        },
        required: {
            id: true,
            type: true,
            sender: true,
            item: true
        }
    }]
});

module.exports = mongoose.model("User", userSchema);
