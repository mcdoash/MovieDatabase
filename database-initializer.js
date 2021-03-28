const mongoose = require("mongoose");
const Movie = require("./models/movie-model");
const User = require("./models/user-model");
const Review = require("./models/review-model");
const Person = require("./models/person-model");
const Role = require("./models/role-model");

const faker = require("faker");
let movies = require("./movie-data/movie-data-100.json");


//build some fake users
let userList = [];
for(let i=0; i<20; i++) {
    let u = new User();
    u.username = faker.internet.userName();
    u.password = faker.internet.password();

    //choose random type
    if(Math.floor(Math.random()) > 0.75) 
        u.type = "contributor";
    
    u.moviesWatched = [];
    u.peopleFollowed = [];
    u.usersFollowed = [];
    u.followers = [];
    userList.push(u);
}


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
    p.followers = [];
    peopleList.push(p);
});


//get all movies from data
let movieList = [];
let roleList = [];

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
    movieList.push(m);
});

function createRole(person, movie, type) {
    let r = new Role();
    r.movie = movie;
    r.type = type;
    
    let personObj = peopleList.find(p => p.name === person);
    r.person = personObj._id;
}

//set user's following and watchlist
userList.forEach(user => {
    let movieNum = Math.floor(Math.random() * 50);
    let moviesAdded = 0;
    while(moviesAdded < movieNum) {
        let i = Math.floor(Math.random() * movieList.length);
        if(!user.moviesWatched.includes(movieList[i]._id)) {
            user.moviesWatched.push(movieList[i]._id);
            moviesAdded++;
            console.log("movie # " + moviesAdded);
        }
    }

    let personNum = Math.floor(Math.random() * 30);
    let peopleAdded = 0;
    while(peopleAdded < personNum) {
        let i = Math.floor(Math.random() * peopleList.length);
        if(!user.peopleFollowed.includes(peopleList[i]._id)) {
            user.peopleFollowed.push(peopleList[i]._id);
            peopleList[i].followers.push(user._id);
            peopleAdded++;
        }
    }

    let userNum = Math.floor(Math.random() * userList.length);
    console.log("add " + userNum + " users.");
    let usersAdded = 0;
    while(usersAdded < userNum) {
        let i = Math.floor(Math.random() * userList.length);

        if(!user.usersFollowed.includes(userList[i]._id) && userList[i]._id != user._id) {
            user.usersFollowed.push(userList[i]._id);
            userList[i].followers.push(user._id);
            usersAdded++;
        }
    }
});
console.log(userList);

//make some fake reviews
let reviewList = [];
for(let i=0; i<200; i++) {
    let r = new Review();

    //assign a random movie
    let movieIndex = Math.floor(Math.random() * movieList.length);
    r.movie = movieList[movieIndex]._id;

    //assign a random user
    let userIndex = Math.floor(Math.random() * userList.length);
    r.author = userList[userIndex]._id;

    r.score = Math.floor(Math.random() * 10 + 1);

    //decide review type
    if(Math.random() > 0.5) {
        r.summary = faker.lorem.sentence();
        r.text = faker.lorem.paragraphs($nb = 2);
    }
    reviewList.push(r);
}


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

		Person.insertMany(peopleList, function(err,result){
            if(err) throw err;
            console.log("All people saved.");
        });

        Movie.insertMany(movieList, function(err,result){
            if(err) throw err;
            console.log("All movies saved.");
        });

        Role.insertMany(roleList, function(err,result){
            if(err) throw err;
            console.log("All roles saved.");
        });

        User.insertMany(userList, function(err,result){
            if(err) throw err;
            console.log("All users saved.");
        });

        Review.insertMany(reviewList, function(err,result){
            if(err) throw err;
            console.log("All reviews saved.");
        });
    });
});