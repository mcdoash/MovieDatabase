const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let roleSchema = Schema({
    person: {
        type: Schema.Types.ObjectId, 
        ref: "Person", 
        required: true
    },
    movie: {
        type: Schema.Types.ObjectId, 
        ref: "Movie", 
        required: true
    },
    type: {
        type: String,
        enum: ["actor", "director", "writer"],
        required: true
    }
});


roleSchema.statics.roleExists = function(movie, person, callback){
    this.exists({$and: [{movie: movie}, {person: person}]}, callback);
}

roleSchema.statics.getRoles = function(movie, person, callback){
    this.find({$and: [{movie: movie}, {person: person}]}, callback);
}

roleSchema.statics.idk = function(movie, person, callback){
    this.find({$and: [{movie: movie}, {person: person}]})
    .populate("person", "name")
    .populate("movie", "title")
    .exec(callback);
}

module.exports = mongoose.model("Role", roleSchema);