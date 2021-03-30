const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let Person = require("../models/person-model");

router.get("/:personid", getRoles, sendPerson);

/*Get a particular person*/
router.param("personid", function(req, res, next, value) {
    Person.getPerson(value, function(err, result) {
        if(err || !result) {
          req.app.locals.send404(req, res);
          return;
        }
        res.person = result;
        next();
        return;
    });
  });

function getRoles(req, res, next) {
    res.person.getRoles(function(err, results) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
        }
        let d = results.filter(role => role.type === "director");
        res.person.moviesDirected = d.map(role => role.movie)

        let w = results.filter(role => role.type === "writer");
        res.person.moviesWritten = w.map(role => role.movie)

        let s = results.filter(role => role.type === "actor");
        res.person.moviesStarred = s.map(role => role.movie)

        next();
        return;
    });
}

/*View a particular person*/
function sendPerson(req, res) {
    res.status(200).render("pages/person", {
      session: req.session, 
      title: res.person.name, 
      person: res.person
    });
  }
  

module.exports = router;