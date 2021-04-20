//add submit event listeners 
document.getElementById("add-person").addEventListener("submit", submitPerson);
document.getElementById("add-movie").addEventListener("submit", submitMovie);


/*Sumbit a new movie to the server*/
function submitMovie(){
    event.preventDefault();
    let data = formatData(new FormData(event.target));
    
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            //redirect to new movie page
            if(this.status == 201){
                let movieID = JSON.parse(this.responseText).id;

                alert("Successfully created movie.")
                window.location.href = "/movies/" + movieID;
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
	req.open("POST", "/movies");
	req.setRequestHeader("Content-Type", "application/json");
	req.send(data);
}


/*Format new movie data*/
function formatData(data) {
    //turn formdata into object
    var dataObj = {};
    data.forEach((value, key) => dataObj[key] = value);

    //convert values to arrays
    dataObj.genre = dataObj.genre.split(", ");
    dataObj.writers = dataObj.writers.split(", ");
    dataObj.directors = dataObj.directors.split(", ");
    dataObj.actors = dataObj.actors.split(", ");

    return JSON.stringify(dataObj);
}


/*Submit a new person to the server*/
function submitPerson(){
    event.preventDefault();
    let person = {};
    person.name = document.forms["add-person"]["name"].value;
    console.log(JSON.stringify(person));
    
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            //redirect to new movie page
            if(this.status == 201){
                let personID = JSON.parse(this.responseText).id;
                alert("Successfully created person.")

                //go to the new person's page
                window.location.href = "/people/" + personID;
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
	req.open("POST", "/people");
	req.setRequestHeader("Content-Type", "application/json");
	req.send(JSON.stringify(person));
}