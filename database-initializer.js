const mongoose = require("mongoose");
const Movie = require("./models/movie-model");
//const User = require("./models/user-model");
const Person = require("./models/person-model");
const Role = require("./models/role-model");


const faker = require("faker");

let movies = require("./movie-data/movie-data-100.json");

/*build some fake users
let userList = [];
for(let i=0; i<50; i++) {
    let u = new User();
    u.username = faker.internet.userName;
    u.password = faker.internet.password;
}
console.log(userList);*/

//get all people from movies
let peopleSet = new Set();
movies.forEach(movie => {
    movie.Actors.forEach(person => {peopleSet.add(person);});
    movie.Director.forEach(person => {peopleSet.add(person);});
    movie.Writer.forEach(person => {peopleSet.add(person);});
});

//create people
let peopleList = [];
peopleSet.forEach(person => {
    let p = new Person();
    p.name = person;
    peopleList.push(p);
});

mongoose.connect("mongodb://localhost/moviedb", {useNewUrlParser: true});
let db = mongoose.connection;

db.on("error", console.error.bind(console, "Connection error."));

db.once("open", function() { 
    mongoose.connection.db.dropDatabase(function(err, result){
		if(err){
			console.log("Error dropping database: " + err);
			return;
        }
        console.log("Recreating database.");

        let finishedPeople = 0;
		peopleList.forEach(person => {
			person.save(function(err,result){
                if(err) throw err;
                finishedPeople++;

				if(finishedPeople >= peopleList.length){
                    console.log("All people saved.");
                    saveMovies();
				}
			})
		});
    });
});

function saveMovies() {
    let finishedMovies = 0;
    movies.forEach(movie => {
        let m = new Movie();
        m.title = movie.Title;
        m.released = movie.Released;
        m.plot = movie.Plot;
        m.rating = movie.Rated;
        m.runtime = movie.Runtime;
        m.genre = movie.Genre;
        m.awards = movie.Awards;
        m.poster = movie.Poster;

        //create roles for each person
        movie.Director.forEach(person => {createRole(person, m._id, "director");});
        movie.Writer.forEach(person => {createRole(person, m._id, "writer");});
        movie.Actors.forEach(person => {createRole(person, m._id, "actor");});
        
        m.similarMovies = m;

        m.save(function(err, result) {
            if(err) throw err;
            finishedMovies++;

            if(finishedMovies >= movies.length)
                console.log("All movies saved.");
        });
    });
}

function createRole(person, movie, type) {
    let r = new Role();
    r.movie = movie;
    r.type = type;
    
    Person.findOne({name: person})
    .select("_id")
    .exec(function(err, result){
        if(err) throw err
        r.person = result._id;

        r.save(function(err, result) {
            if(err) throw err;
        });
    });
}