const mongoose = require("mongoose");
const Movie = require("./models/movie-model");

mongoose.connect("mongodb://localhost/moviedb", {useNewUrlParser: true});
let db = mongoose.connection;

let movies = require("./movie-data/movie-data-10.json");
let finishedMovies = 0;

db.on("error", console.error.bind(console, "Connection error."));

db.once("open", function() { 
    mongoose.connection.db.dropDatabase(function(err, result){
		if(err){
			console.log("Error dropping database: " + err);
			return;
        }
        console.log("Recreating database.");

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
            m.directors = movie.Director;
            m.writers = movie.Writer;
            m.actors = movie.Actors;
            m.similarMovies = m;

            m.save(function(err, result) {
                if(err) throw err;
                finishedMovies++;

                console.log("Saved movie #" + finishedMovies + "\n" + result);

                if(finishedMovies >= movies.length)
                    console.log("All movies saved.");
            });
        });
    });
});