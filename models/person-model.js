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
	.exec(callback);
};

/*Get a list of users who follow certain people*/
personSchema.statics.getFollowers = function(people, callback){
	this.model("Connection").find()
    .where("followee").in(people)
    .select("-_id")
	.exec(function(err, results) {
        if(err) console.log(err);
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
