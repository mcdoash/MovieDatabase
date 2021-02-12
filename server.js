const express = require("express");
const fs = require("fs");
const pug = require("pug");

let app = express();
const server = require("http").createServer(app);

//serve static files
app.use(express.static("public"));

//start server
server.listen(3000);
console.log("Server running on port 3000");