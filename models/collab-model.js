const mongoose = require("mongoose");
const Schema = mongoose.Schema;
let Person = require("../models/person-model");

let collabSchema = Schema({
    person1: {
        type: Schema.Types.ObjectId, 
        ref: "Person",
        required: true
    },
    person2: {
        type: Schema.Types.ObjectId, 
        ref: "Person",
        required: true
    },
    count: {
        type: Number,
        default: 1,
        min: 1
    }
});

/*Get a person and populate their top collaborators*/
collabSchema.statics.getPerson = function(id, callback) {
    this.find()
    .where("person1").equals(id)
    .sort("-count")
    .limit(5)
    .populate("person1")
    .populate("person2")
    .exec(function(err, results) {
        //if person has never been in a movie, they won't have any collabs
        if(!results || !results.length) {
            Person.findById(id, callback);
        }
        else {
            let person = results[0].person1;
            person.topCollabs = results.map(result => result.person2);
    
            callback(err, person);
        }
    });
}

/*Update collaboration counts between a set of people*/
collabSchema.statics.updateCollabs = function(people) {
    people.forEach(person => {
        people.forEach(collab => {
            if(person != collab) {
                this.updateOne(
                    {person1: person, person2: collab},
                    {$inc: {count: 1}}, //+=1
                    {upsert: true} //create if DNE
                )
                .exec();
            }
        });
    });
}

module.exports = mongoose.model("Collab", collabSchema);
