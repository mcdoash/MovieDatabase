const mongoose = require("mongoose");
const Schema = mongoose.Schema;

let personSchema = Schema({
    name: {
        type: String, 
        unique: true, 
        required: [true, "A person must have a name."]
    }
});


/*Find a set of people to check if they exist*/
personSchema.statics.checkPeople = function(people, callback) {
    this.find()
    .where("name").equals(people)
    .select("_id")
    .exec(callback);
}


/*Find all people whose name starts with a given query*/
personSchema.statics.searchPeople = function(value, callback) {
    this.find()
    .where("name").regex(new RegExp("^" + value, "i"))
    .select("-_id name")
    .exec(callback);
}

/*Get a list of all the movies a person has appeared in*/
personSchema.methods.getRoles = function(callback){
	this.model("Role").find()
    .where("person").equals(this._id)
	.populate([{path: "movie", select: "id title"}])
	.exec(function(err, results) {
        //separate into types fo only need to query once
        let response = {};

        //get directed movies
        let d = results.filter(role => role.type === "director");
        response.directors = d.map(role => role.movie);
        
        //get written movies
        let w = results.filter(role => role.type === "writer");
        response.writers = w.map(role => role.movie);

        //get acted movies
        let a = results.filter(role => role.type === "actor");
        response.actors = a.map(role => role.movie);

        callback(err, response);
    });
};

/*Get a list of users who follow certain people*/
personSchema.statics.getFollowers = function(people, callback){
	this.model("Connection").find()
    .where("followee").in(people)
    .select("-_id")
	.exec(function(err, results) {
        //filter results by person
        let res = {};

        results.forEach(result => {
            if(!res[result.followee]) {
                res[result.followee] = [];
            }
            res[result.followee].push(result.follower);
        });
        callback(err, res);
    });
}

module.exports = mongoose.model("Person", personSchema);
