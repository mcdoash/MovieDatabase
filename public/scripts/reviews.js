document.getElementById("new-review").addEventListener("submit", submitReview);

function submitReview() {
    event.preventDefault();
    let review = formatReview(new FormData(event.target));
    console.log(review);
    
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            //redirect to new movie page
            if(this.status == 201){
                let personID = JSON.parse(this.responseText).id;

                alert("Successfully created person.")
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
	//req.send(review);
}

function formatReview(data) {
    //turn formdata into object
    var dataObj = {};
    data.forEach((value, key) => dataObj[key] = value);
    return JSON.stringify(dataObj);
}