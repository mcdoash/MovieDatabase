const express = require('express');
let router = express.Router();

const mongoose = require("mongoose");
const ObjectId= require("mongoose").Types.ObjectId
let User = require("../models/user-model");

/*View a particular user*/
app.get("/users/:userid", function(req, res) {
    //simulate different users
    let thisUser = {...testUser};
    thisUser.username = req.params.userid;
  
    res.status(200)
    .send(pug.renderFile("views/pages/user.pug", {
      session: session, 
      title: thisUser.username, 
      user: thisUser}));
  });
  
  
  /*View a particular user's watchlist*/
  app.get("/users/:userid/watchlist", function(req, res) {
    //simulate different users
    let thisUser = {...testUser};
    thisUser.username = req.params.userid;
  
    //dummy pagination data
    let section = {total: 15, start: 0, end: 10}
  
    res.status(200)
    .send(pug.renderFile("views/pages/movie-list.pug", {
      session: session, 
      title: thisUser.username + "'s Watchlist",
      type: "watchlist", 
      section: section,
      movies: exampleMovies, 
      user: thisUser.username}));
  });
  
  
  /*View a particular user's reviews*/
  app.get("/users/:userid/reviews", function(req, res) {
    //simulate different users
    let thisUser = {...testUser};
    thisUser.username = req.params.userid;
  
    res.status(200)
    .send(pug.renderFile("views/pages/review-list.pug", {
      session: session, 
      title: testUser.username + "'s Reviews", 
      type: "users", 
      id: thisUser.username, 
      reviewList: thisUser.reviews}));
  });
  
  
  /*View a particular review of a user*/
  app.get("/users/:userid/reviews/:reviewID", function(req, res) {
    //simulate different users
    let thisUser = {...testUser};
    thisUser.username = req.params.userid;
    
    let review = thisUser.reviews[req.params.reviewID];
    if(review) {
      res.status(200)
      .send(pug.renderFile("views/pages/review-list.pug", {
        session: session, 
        title: testUser.username + "'s Review of " + review.movie.title, 
        type: "users", 
        id: thisUser.username, 
        reviewList: [review]}));
    }
    else {
      res.redirect("/404");
    }
  });