const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let User = require("../models/user-model");
let Review = require("../models/review-model");

let testUser = require("../example-data/example-user.json");
let exampleMovies = require("../movie-data/movie-data-10.json");
testUser.recommended = exampleMovies;


router.get("/:userID", getReviews, sendUser);

router.get("/:userID/watchlist", getWatchlist, sendWatchlist);

router.get("/:userID/reviews", getReviews, sendReviewList);
router.get("/:userID/reviews/:reviewID", getOneReview, sendSingleReview);

router.delete("/:userID/followedpeople/:personID", auth, removePerson);
router.delete("/:userID/followedusers/:otherUserID", auth, removeUser);


/*Get a particular user*/
router.param("userID", function(req, res, next, value) {
  User.findByUsername(value, function(err, result) {
      if(err || !result) {
        req.app.locals.send404(req, res);
        return;
      }
      res.user = result;
      next();
      return;
  });
});

function auth(req, res, next) {
  if(!req.session.loggedIn || req.session.user._id != res.user._id) {
    req.app.locals.send401(req, res);
    return;
  }
  else next();
  return;
}

function getOneReview(req, res, next) {
  Review.getReview(req.params.reviewID, function(err, results) {
    if(err) {
      req.app.locals.send404(req, res);
      return;
    }
    res.review = results;
    next();
    return;
  });
}

function getReviews(req, res, next) {
  Review.getUserReviews(res.user._id, function(err, results) {
    if(err) console.log(err);
    res.user.reviews = results;
    next();
    return;
  });
}

/*View a particular user*/
function sendUser(req, res, next) {
  res.status(200).render("pages/user.pug", {
    session: req.session, 
    title: res.user.username, 
    user: res.user});
}
  
/*fully populate a user's watchlist*/
function getWatchlist(req, res, next) {
  res.user.populateMovies(function(err, result) {
    if(err) console.log(err);
    res.user = result;
    next();
    return;
  });
}
  
/*View a particular user's watchlist*/
function sendWatchlist(req, res) {
  res.status(200).render("pages/movie-list", {
    session: req.session, 
    title: res.user.username + "'s Watchlist",
    type: "watchlist",
    movies: res.user.moviesWatched, 
    user: res.user.username
  });
}


/*View a particular user's reviews*/
function sendReviewList(req, res) {
  res.status(200).render("pages/review-list", {
    session: req.session, 
    title: res.user.username + "'s Reviews", 
    type: "users", 
    id: res.user.username, 
    reviewList: res.user.reviews
  });
}


/*View a particular review of a user*/
function sendSingleReview(req, res) {
  res.status(200).render("pages/review-list", {
    session: req.session, 
    title: res.user.username + "'s Review of " + res.review.movie.title, 
    type: "users", 
    id: res.user.username, 
    reviewList: [res.review]
  });
}


function removePerson(req, res, next) {
  User.removePerson(res.user._id, req.params.personID, function(err, result) {
    if(err) {
      console.log(err);
      return;
    }
    console.log(result);
    res.status(200).send();
  });
}

function removeUser(req, res, next) {
  User.removeUser(res.user._id, req.params.otherUserID, function(err, result) {
    if(err) {
      console.log(err);
      return;
    }
    console.log(result);
    res.status(200).send();
  });
}


module.exports = router;